/* ---------------------------------------------------------------------------
   DOWNTOWN — the walls, and the ground under them.

   Nothing here is a picture laid end to end. Each of the twenty-four
   buildings you can walk up to has a front painted for it alone: its own
   brick or stone, its own windows, cornice, signs and stains. Every other
   wall in town is put together window by window from a sheet of single
   windows, so no two windows in a row need be alike and no building is a
   copy of another; each takes a colour of its own as well.

   Walls are painted as they are by day. What is lit at night is a second
   picture laid over the first when it is dark, so the same wall has glass
   that mirrors the sky at noon and lamps behind the curtains at midnight.

   The road and the sidewalks keep a fine grain that can repeat unseen, and
   take everything that would be recognised twice (patches, cracks, stains,
   the odd new slab) from one long drawing of the whole avenue.
   --------------------------------------------------------------------------- */
import { WALL_HEAD, WALL_RELIEF, wallLook, groundShade, groundShine } from './reel.js';
import { chipOnly, FLAT } from './lean.js';
import { snowy } from './season.js';
import { photo, SHADE } from './photo.js';
import { LAY, WALL, relay } from './photo-lay.js';
import { SALLES, punch, salleU, SALLE } from './windows.js';
const NROOM = Math.max(1, Object.keys(SALLES).length);
import { letGo, laterAll, HAND } from './lean.js';   /* phones: a painted picture is not held twice */
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif', SCRIPT = '"Snell Roundhand", "Brush Script MT", cursive';
/* a stream of chance from a number: the number is stirred first, so neighbouring numbers give unrelated streams */
const R = seed => { let s = (Math.imul((seed | 0) ^ 0x5bd1e995, 0x9e3779b1) >>> 0) % 2147483646 + 1; const f = () => (s = s * 16807 % 2147483647) / 2147483647; f(); f(); return f; };
const hash = str => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const pk = (r, a) => a[Math.floor(r() * a.length)];

/* the twenty-four fronts: stuff, colours, kind of window, and what makes each one itself */
const SPEC = {
  gym:      { mat: 'brick', wall: '#7b4a3b', trim: '#b6a892', frame: '#1b1c1e', kind: 'loft', ww: .8, wh: .66, piers: 1, cornice: 'corbel', ghost: 'LA FORGE · DEPUIS 1924', lit: .34 },
  premiere: { mat: 'brick', wall: '#b87ac8', trim: '#f4f1e8', frame: '#5a3a9a', kind: 'sash', ww: .46, wh: .58, cornice: 'bracket', corniceCol: '#f4f1e8', mural: 'numbers', lit: .3 },
  trois:    { mat: 'brick', wall: '#c88a5a', trim: '#f4f1e8', frame: '#8a3a2a', kind: 'sash', ww: .46, wh: .58, cornice: 'bracket', corniceCol: '#f4f1e8', mural: 'numbers', lit: .3 },
  cinq:     { mat: 'brick', wall: '#6a8ac8', trim: '#f4f1e8', frame: '#2a4a9a', kind: 'sash', ww: .46, wh: .58, cornice: 'bracket', corniceCol: '#f4f1e8', mural: 'numbers', lit: .3 },
  deux:     { mat: 'brick', wall: '#c8604a', trim: '#f4f1e8', frame: '#2a7a5a', kind: 'sash', ww: .46, wh: .58, cornice: 'bracket', corniceCol: '#f4f1e8', mural: 'numbers', lit: .3 },
  rent1:    { mat: 'brick', wall: '#d8cdb4', trim: '#8a8474', frame: '#2f5a44', kind: 'sash', ww: .44, wh: .58, cornice: 'bracket', ghost: 'MEUBLES ET TAPIS', ac: .2, lit: .2 },
  laundry:  { mat: 'brick', wall: '#c99a4a', trim: '#f1ebdc', frame: '#f4f1e8', kind: 'arch', ww: .5, wh: .62, belt: 2, quoins: 1, cornice: 'dentil', boxes: .3, lit: .36 },
  cinema:   { mat: 'stucco', wall: '#e3d6b8', trim: '#b9442f', frame: '#3a2a22', kind: 'port', ww: .3, wh: .34, mural: 'fins', cornice: 'deco', lit: .5, bays: 5 },
  diner:    { mat: 'brick', wall: '#8f3f33', trim: '#e9e2d0', frame: '#ebe7dc', kind: 'sash', ww: .46, wh: .6, cornice: 'bracket', corniceCol: '#24483a', ac: .35, neon: ['CHAMBRES', '#ff5a4a'], lit: .4 },
  school:   { mat: 'brick', wall: '#9a5140', trim: '#d9d0ba', frame: '#f2efe6', kind: 'triple', ww: .86, wh: .68, belt: 1, cornice: 'coping', mural: 'banner', bays: 5, lit: .3 },
  arcade:   { mat: 'iron', wall: '#1d1b22', trim: '#3a3442', frame: '#0c0c10', kind: 'loft', ww: .82, wh: .72, piers: 1, cornice: 'dentil', glowIn: '190,110,255', lit: .5 },
  gallery:  { mat: 'iron', wall: '#eeeae0', trim: '#fbf9f3', frame: '#17171a', kind: 'loft', ww: .84, wh: .76, piers: 1, cornice: 'bracket', corniceCol: '#f4f1e8', lit: .3 },
  hotel:    { mat: 'stone', wall: '#cfc5ad', trim: '#e9e1cc', frame: '#3d3526', kind: 'deco', ww: .52, wh: .7, piers: 1, mural: 'crown', cornice: 'deco', spandrel: '#4d4030', lit: .46, bays: 5 },
  rent2:    { mat: 'brick', wall: '#6f88a8', trim: '#f4f1e8', frame: '#f6f4ec', kind: 'sash', ww: .46, wh: .58, cornice: 'bracket', corniceCol: '#f4f1e8', mural: 'numbers', lit: .3 },
  books:    { mat: 'stone', wall: '#7a5645', trim: '#93705c', frame: '#2a1e18', kind: 'round', ww: .46, wh: .66, belt: 1, cornice: 'dentil', mural: 'ivy', boxes: .15, lit: .42 },
  bank:     { mat: 'stone', wall: '#d6d1c2', trim: '#efece2', frame: '#3b3d40', kind: 'tall', ww: .44, wh: .74, piers: 1, belt: 3, cornice: 'dentil', mural: 'banners', lit: .3, bays: 5 },
  dance:    { mat: 'stucco', wall: '#e6b9a8', trim: '#fbf5ec', frame: '#fbf5ec', kind: 'round', ww: .62, wh: .74, cornice: 'coping', belt: 4, lit: .45, bays: 4 },
  pizza:    { mat: 'brick', wall: '#6d2f28', trim: '#c9bfa8', frame: '#d9d4c6', kind: 'sash', ww: .44, wh: .58, cornice: 'bracket', mural: 'stripe', ac: .4, lit: .42 },
  soon:     { mat: 'brick', wall: '#9a8f80', trim: '#c9c2b2', frame: '#4a4640', kind: 'sash', ww: .46, wh: .6, cornice: 'coping', mural: 'net', lit: .06 },
  barber:   { mat: 'brick', wall: '#c2a274', trim: '#f0e9d8', frame: '#14233f', kind: 'pair', ww: .74, wh: .58, cornice: 'dentil', awn: ['#14233f', '#f4f1e6'], quoins: 1, lit: .36 },
  studio:   { mat: 'panel', wall: '#3a3d43', trim: '#23252a', frame: '#0e0f11', kind: 'slit', ww: .3, wh: .7, cornice: 'coping', neon: ['EN ONDES', '#ff3b30'], lit: .4, bays: 6 },
  pub:      { mat: 'brick', wall: '#84463a', trim: '#efe8d6', frame: '#f4f1e8', kind: 'georgian', ww: .5, wh: .66, belt: 4, cornice: 'dentil', corniceCol: '#12382a', boxes: .7, band: ['BIÈRES · STOUT · MUSIQUE', '#12382a', '#e3bd62'], lit: .5, bays: 4 },
  clothes:  { mat: 'glass', wall: '#5f8f9a', trim: '#f2f4f5', frame: '#dfe5e8', kind: 'curtain', ww: 1, wh: 1, cornice: 'coping', fins: 1, lit: .4, bays: 5 },
  coffee:   { mat: 'brick', wall: '#6e4a36', trim: '#4f8a78', frame: '#20201e', kind: 'archloft', ww: .78, wh: .7, piers: 1, cornice: 'bracket', corniceCol: '#4f8a78', ghost: 'TORRÉFACTEUR', lit: .44, bays: 4 },
  records:  { mat: 'brick', wall: '#d8a52c', trim: '#2a2622', frame: '#2a2622', kind: 'sash', ww: .44, wh: .58, cornice: 'coping', mural: 'vinyl', lit: .36 },
  pharmacy: { mat: 'terracotta', wall: '#f3efe6', trim: '#f2b8cd', frame: '#8c2d5c', kind: 'tall', ww: .42, wh: .72, belt: 3, cornice: 'deco', corniceCol: '#f2b8cd', lit: .34, bays: 5 },
  aquarium: { mat: 'glass', wall: '#3a7a9a', trim: '#e0f4ff', frame: '#cfe6f0', kind: 'curtain', ww: 1, wh: 1, cornice: 'coping', fins: 1, lit: .5, bays: 5 },
  planet:   { mat: 'stone', wall: '#4a4e6a', trim: '#8a90b8', frame: '#1a1e3a', kind: 'round', ww: .5, wh: .68, belt: 2, cornice: 'deco', lit: .3 },
  bowling:  { mat: 'iron', wall: '#2a1a3a', trim: '#4a2a5a', frame: '#0c0c10', kind: 'loft', ww: .8, wh: .7, piers: 1, cornice: 'dentil', glowIn: '255,110,220', lit: .5 },
  choco:    { mat: 'brick', wall: '#8a5236', trim: '#f1e0c0', frame: '#f1e0c0', kind: 'sash', ww: .46, wh: .6, cornice: 'bracket', boxes: .5, ghost: 'CHOCOLAT FIN', lit: .4 },
  pets:     { mat: 'brick', wall: '#a8c8a0', trim: '#f4f1e8', frame: '#2a8a5a', kind: 'sash', ww: .46, wh: .58, cornice: 'coping', boxes: .6, lit: .36 },
  fire:     { mat: 'brick', wall: '#9a3a2a', trim: '#e8e2d0', frame: '#f4f1e8', kind: 'arch', ww: .56, wh: .66, belt: 1, quoins: 1, cornice: 'dentil', ghost: 'POMPIERS · CASERNE 7', lit: .4, bays: 4 },
  luthier:  { mat: 'brick', wall: '#8a5a3a', trim: '#e8d8b8', frame: '#3a2a1e', kind: 'pair', ww: .72, wh: .58, cornice: 'bracket', ac: .2, lit: .4 },
  serre:    { mat: 'glass', wall: '#8ab8a0', trim: '#f4f8f4', frame: '#f4f8f4', kind: 'curtain', ww: 1, wh: 1, cornice: 'coping', fins: 1, mural: 'ivy', lit: .4, bays: 5 },
  lutins:   { mat: 'brick', wall: '#2a6a44', trim: '#c8201c', frame: '#f4f1e8', kind: 'georgian', ww: .5, wh: .64, belt: 2, cornice: 'dentil', corniceCol: '#c8201c', boxes: .4, lit: .6 },
  sucre:    { mat: 'brick', wall: '#a8743c', trim: '#f1e6d0', frame: '#6a3a1a', kind: 'sash', ww: .46, wh: .6, cornice: 'bracket', ghost: 'SIROP D’ÉRABLE', ac: .2, lit: .4 },
  minigolf: { mat: 'panel', wall: '#2a1a4a', trim: '#1a1030', frame: '#0e0a1a', kind: 'slit', ww: .3, wh: .7, cornice: 'coping', neon: ['FLUO', '#c8ff3a'], lit: .5 },
  atelier:  { mat: 'iron', wall: '#e8e4da', trim: '#f8f6f0', frame: '#e8552a', kind: 'loft', ww: .82, wh: .74, piers: 1, cornice: 'bracket', lit: .4 },
  bakery:   { mat: 'stucco', wall: '#f0dcb8', trim: '#8a5a2a', frame: '#8a5a2a', kind: 'round', ww: .5, wh: .66, cornice: 'coping', awn: ['#8a5a2a', '#f6e8d0'], boxes: .5, lit: .4 },
  magic:    { mat: 'brick', wall: '#5a3a7a', trim: '#c9a227', frame: '#1a0e2a', kind: 'arch', ww: .5, wh: .64, cornice: 'deco', corniceCol: '#c9a227', glowIn: '200,160,255', lit: .5 },
  puppets:  { mat: 'stucco', wall: '#e8c8a0', trim: '#b3201c', frame: '#b3201c', kind: 'round', ww: .56, wh: .7, cornice: 'coping', belt: 3, lit: .4 },
  pool:     { mat: 'concrete', wall: '#b8d0dc', trim: '#f4f8fa', frame: '#1a6a9a', kind: 'square', ww: .66, wh: .5, cornice: 'coping', lit: .3 },
  climb:    { mat: 'panel', wall: '#8a9098', trim: '#6a7078', frame: '#2a2c30', kind: 'slit', ww: .3, wh: .74, cornice: 'coping', neon: ['GRIMPE', '#ff7a3a'], lit: .4 },
  trains:   { mat: 'brick', wall: '#7a8a66', trim: '#f1e6d0', frame: '#1f4a3a', kind: 'sash', ww: .46, wh: .6, cornice: 'dentil', ghost: 'CHEMIN DE FER', lit: .36 },
  ludo:     { mat: 'stucco', wall: '#c8b8f0', trim: '#f4f1e8', frame: '#7a5cff', kind: 'pair', ww: .72, wh: .6, cornice: 'coping', boxes: .3, lit: .4 },
  pharmacie: { mat: 'stucco', wall: '#dff0e6', trim: '#ffffff', frame: '#1f9a5a', kind: 'pair', ww: .72, wh: .6, cornice: 'coping', boxes: .3, lit: .4 },
  sushi:    { mat: 'brick', wall: '#4a3a38', trim: '#b3201c', frame: '#1c1614', kind: 'sash', ww: .46, wh: .6, cornice: 'bracket', corniceCol: '#b3201c', lit: .5 },
  labo:     { mat: 'glass', wall: '#6a9ac8', trim: '#f2f4f5', frame: '#e8eef4', kind: 'curtain', ww: 1, wh: 1, cornice: 'coping', fins: 1, lit: .45 },

  horloger: { mat: 'stone', wall: '#b8a888', trim: '#efe2c4', frame: '#4a3018', kind: 'round', ww: .46, wh: .66, belt: 1, cornice: 'dentil', quoins: 1, lit: .4 },
  trampo:   { mat: 'panel', wall: '#f08a4a', trim: '#2a3a6a', frame: '#22305a', kind: 'square', ww: .66, wh: .5, cornice: 'coping', lit: .4 },
  poste:    { mat: 'stone', wall: '#dccfae', trim: '#f4ecd8', frame: '#6a2a20', kind: 'tall', ww: .44, wh: .74, piers: 1, cornice: 'dentil', belt: 1, lit: .36 },
  tele:     { mat: 'iron', wall: '#2a3048', trim: '#4a5478', frame: '#0c1020', kind: 'loft', ww: .84, wh: .74, piers: 1, cornice: 'coping', neon: ['EN ONDES', '#ff3b30'], lit: .5 },
  later:    { mat: 'concrete', wall: '#8d8c86', trim: '#6f6e69', frame: '#2b2c2e', kind: 'square', ww: .56, wh: .5, cornice: 'coping', mural: 'boards', lit: .08 },
  flowers:  { mat: 'brick', wall: '#8fa58a', trim: '#f6f3ea', frame: '#f6f3ea', kind: 'sash', ww: .46, wh: .6, cornice: 'bracket', corniceCol: '#f6f3ea', boxes: 1, mural: 'ivy', lit: .4 },
};
/* which sheet row, and what tint, stands in for each front on its side walls and round the corner */
const KIN = { loft: 4, sash: 0, arch: 1, port: 9, triple: 3, deco: 8, round: 1, tall: 2, pair: 3, slit: 7, georgian: 0, curtain: 6, archloft: 4, square: 7 };

export function cityWalls({ THREE, group, renderer = null, low, aniso, C, sun = [.36, .8, -.48] }) {
  const { BAY, FL, GF } = C;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; };
  /* a wall's picture is drawn once and never again: once the card has it, the page lets its own copy go */
  const T = (cv, pre, mine = false) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.premultiplyAlpha = !!pre;
    if (HAND) return mine ? t : letGo(t, cv, renderer);
    t.onUpdate = () => { t.onUpdate = null; setTimeout(() => { try { cv.width = cv.height = 1; } catch (_) {} }, 50); }; return t; };
  const shadeU = { uShade: { value: null }, uShadeAt: { value: new THREE.Vector4() }, uShadeOn: { value: 0 } };
  const U = { uNight: { value: 0 }, uWall: { value: new THREE.Color(1, 1, 1) } };
  const faceU = { uBrickA: { value: photo(THREE, 'course-red', { aniso }) }, uBrickB: { value: photo(THREE, 'course-old', { aniso }) }, uRough: { value: photo(THREE, 'concrete', { aniso, srgb: false, max: 512 }) } };
  const mat = (base, lights, tinted) => { const m = new THREE.MeshBasicMaterial({ map: base, vertexColors: !!tinted, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { sh.uniforms.uNight = U.uNight; sh.uniforms.uWall = U.uWall; sh.uniforms.uLights = { value: lights }; Object.assign(sh.uniforms, faceU, salleU(THREE)); Object.assign(sh.uniforms, shadeU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvL;\nattribute float aKind;\nvarying float vKind;\nvarying vec2 vUvL;\nvarying vec3 vShP;').replace('#include <uv_vertex>', '#include <uv_vertex>\n\tvUvL = uvL; vKind = aKind;\n\tvShP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;\nuniform vec3 uWall;\nuniform sampler2D uLights;\nvarying vec2 vUvL;\nvarying vec3 vShP;\nvarying float vKind;\n' + WALL_HEAD + SHADE + LAY + WALL + WALL_RELIEF + SALLE)
        .replace('#include <color_fragment>', '#include <color_fragment>\n\tif ( vKind > 8.5 ) { float gl = ( 1.0 - smoothstep( .62, .92, sampledDiffuseColor.a ) ) * uSalOn; if ( gl > .01 ) { vec3 R, I; salleFrame( vShP, vMapUv, R, I ); vec3 v = normalize( vShP - cameraPosition ); float f = fract( vMapUv.x * 16.0 ) - .5, w = dot( vShP, R ), id = floor( layH( vec2( floor( ( w - f * 2.75 ) / 2.75 + .5 ), dot( vShP, I ) > 0.0 ? 3.0 : 7.0 ) ) * ' + NROOM + '.0 ); diffuseColor.rgb = mix( diffuseColor.rgb, salle( id, vec2( f * 2.75, vShP.y ), normalize( vec3( dot( v, R ), v.y, dot( v, I ) ) ), vec3( 2.6, 3.3, 7.0 ) ), gl ); } }\n\telse if ( vKind > .5 ) { float wM = 1.0 - smoothstep( .84, .97, sampledDiffuseColor.a ); if ( wM > .01 ) { vec3 wf = wallFace( vKind, vShP, diffuseColor.rgb ); reW = wM; diffuseColor.rgb = mix( diffuseColor.rgb, wf, wM ); } }\n\tvec4 wLit = texture2D( uLights, vUvL );\n\tdiffuseColor.rgb = diffuseColor.rgb * uWall * ( 1.0 - wLit.a * uNight ) + wLit.rgb * uNight;\n\tfloat shS = sunAt( vShP + vec3( 0.943, 1.054, -0.333 ) );\n\tdiffuseColor.rgb *= mix( vec3( 0.6, 0.66, 0.79 ), vec3( 1.18, 1.12, 1.0 ), shS ) * step( 0.5, uShadeOn ) + step( uShadeOn, 0.5 );' + wallLook(sun)); };
    return m; };

  /* ---------------- stuff walls are made of ---------------- */
  /* the stuff itself (brick, stone, plaster) is laid by the wall's shader, over the whole house at once, wherever this drawing is a little see-through:
     painted here it would break at the edge of every window's square. What is drawn on top (windows, trim, signs) closes the gap again. */
  const KINDS = { brick: 1, stone: 3, concrete: 4, panel: 4, stucco: 5, iron: 5, terracotta: 6, glass: 0 };
  const wallMat = (g, x, y, w, h, u, m, col) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = col; g.fillRect(x, y, w, h);
    if (m === 'glass') { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
    else { g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x, y, w, h); } g.restore(); };
  /* big soft differences of tone: no two stretches of the same wall weather alike */
  const mottle = (g, x, y, w, h, r, n, k = 1) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < n; i++) { const cx = x + r() * w, cy = y + r() * h, rad = (.12 + r() * .5) * Math.max(w, h) * .5, rg = g.createRadialGradient(cx, cy, 0, cx, cy, rad), d = r() < .55; rg.addColorStop(0, `rgba(${d ? '20,14,10' : '255,246,230'},${(.05 + r() * .09) * k})`); rg.addColorStop(1, `rgba(${d ? '20,14,10' : '255,246,230'},0)`); g.fillStyle = rg; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); }
    g.restore(); };

  /* ---------------- glass by day, the room behind it by night ---------------- */
  const CURT = ['#b9463c', '#3f5d94', '#c9b27a', '#5c8a5e', '#e7e2d4', '#8a5a8f', '#d98a3a', '#6a6f78', '#f1c9d2'];
  const glassDay = (g, x, y, w, h, r, o) => { const k = r(), gr = g.createLinearGradient(x, y, x + w * .25, y + h); gr.addColorStop(0, k < .5 ? '#a3bcd4' : '#8ba6c2'); gr.addColorStop(.5, '#4a5d73'); gr.addColorStop(1, '#283340'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    const q = r();
    if (o.office) { if (q < .55) { g.fillStyle = 'rgba(232,232,226,.5)'; g.fillRect(x, y, w, h * (.12 + r() * .5)); } }
    else if (q < .2) { g.fillStyle = 'rgba(238,235,226,.86)'; const d = h * (.3 + r() * .7), st = Math.max(2, h * .07); for (let yy = y; yy < y + d; yy += st) g.fillRect(x, yy, w, st * .56); }
    else if (q < .46) { g.fillStyle = pk(r, CURT); g.globalAlpha = .82; g.fillRect(x, y, w * (.18 + r() * .1), h); g.fillRect(x + w * (.74 + r() * .06), y, w * .3, h); g.globalAlpha = 1; }
    else if (q < .58) { g.fillStyle = 'rgba(246,244,238,.55)'; g.fillRect(x, y, w, h); }
    else if (q < .66) { g.fillStyle = '#2f6a34'; g.beginPath(); g.ellipse(x + w * (.25 + r() * .5), y + h * .84, w * .18, h * .15, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + w * .55, y); g.lineTo(x + w * .82, y); g.lineTo(x + w * .36, y + h); g.lineTo(x + w * .09, y + h); g.closePath(); g.fill(); };
  const hueOf = (r, office, own) => { if (own) return own.split(',').map(Number); const c = r(); return office ? (c < .65 ? [236, 242, 255] : [255, 238, 204]) : c < .5 ? [255, 214, 150] : c < .72 ? [255, 184, 105] : c < .88 ? [200, 226, 255] : [255, 170, 190]; };
  const lightIn = (c, x, y, w, h, r, office, hue) => { const gr = c.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, `rgb(${hue})`); gr.addColorStop(1, `rgb(${hue.map(v => Math.round(v * .62))})`); c.fillStyle = gr; c.fillRect(x, y, w, h);
    const q = r();
    if (office) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 1; i < 4; i++) c.fillRect(x + w * i / 4 - w * .08, y + h * .08, w * .16, h * .04); c.fillStyle = 'rgba(20,24,34,.55)'; c.fillRect(x, y + h * .72, w, h * .28); if (q < .3) { c.fillStyle = 'rgba(16,14,14,.8)'; c.beginPath(); c.arc(x + w * (.2 + r() * .6), y + h * .6, w * .06, 0, 7); c.fill(); } }
    else if (q < .28) { c.fillStyle = 'rgba(60,40,30,.5)'; for (let yy = y, st = Math.max(2, h * .07); yy < y + h * (.3 + r() * .6); yy += st) c.fillRect(x, yy, w, Math.max(1, h * .03)); }
    else if (q < .54) { c.fillStyle = `rgba(${pk(r, ['120,40,40', '40,60,110', '110,90,50', '60,90,60', '110,60,110'])},.68)`; c.fillRect(x, y, w * .26, h); c.fillRect(x + w * .74, y, w * .26, h); }
    else if (q < .68) { c.fillStyle = 'rgba(20,16,14,.82)'; const px = x + w * (.3 + r() * .4); c.beginPath(); c.arc(px, y + h * .52, w * .1, 0, 7); c.fill(); c.fillRect(px - w * .16, y + h * .6, w * .32, h * .4); }
    else if (q < .78) { c.fillStyle = 'rgba(30,70,30,.86)'; c.beginPath(); c.ellipse(x + w * .28, y + h * .8, w * .17, h * .2, 0, 0, 7); c.fill(); }
    else if (q < .86) { c.fillStyle = 'rgba(120,180,255,.75)'; c.fillRect(x + w * .5, y + h * .5, w * .36, h * .22); }
    else if (q < .93) { c.fillStyle = 'rgba(24,60,30,.9)'; c.beginPath(); c.moveTo(x + w * .68, y + h * .25); c.lineTo(x + w * .9, y + h); c.lineTo(x + w * .46, y + h); c.closePath(); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = pk(r, ['#ff3b30', '#ffd23a', '#3aa0ff', '#34d058', '#fff']); c.beginPath(); c.arc(x + w * (.56 + r() * .26), y + h * (.45 + r() * .5), Math.max(1, w * .022), 0, 7); c.fill(); } } };
  /* one window: (x, y, w, h) is the glass; o = { r, u, trim, frame, lit, office, own } */
  function win(g, gl, x, y, w, h, kind, o) {
    if (kind === 'pair' || kind === 'triple') { const n = kind === 'pair' ? 2 : 3, gap = w * .05, ww = (w - gap * (n - 1)) / n; for (let i = 0; i < n; i++) win(g, gl, x + i * (ww + gap), y, ww, h, 'tall', o); return; }
    if (kind === 'slit') kind = 'plain';
    const r = o.r, u = o.u, lw = Math.max(1, Math.min(w, h) * .045), arc = kind === 'arch' || kind === 'archloft';
    const path = c => { c.beginPath();
      if (arc) { c.moveTo(x, y + h); c.lineTo(x, y + w * .26); c.ellipse(x + w / 2, y + w * .26, w / 2, w * .26, 0, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); }
      else if (kind === 'round') { c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); }
      else if (kind === 'port') c.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, 7);
      else c.rect(x, y, w, h); };
    if (o.trim && kind !== 'curtain') { g.fillStyle = o.trim; if (kind !== 'port') g.fillRect(x - w * .09, y + h, w * 1.18, Math.max(2, u * .1));
      if (arc || kind === 'round' || kind === 'port') { g.strokeStyle = o.trim; g.lineWidth = Math.max(2, u * .2); path(g); g.stroke(); } else g.fillRect(x - w * .06, y - u * .15, w * 1.12, Math.max(2, u * .13));
      g.fillStyle = 'rgba(0,0,0,.28)'; if (kind !== 'port') g.fillRect(x - w * .09, y + h + Math.max(2, u * .1), w * 1.18, Math.max(1, u * .035)); }
    g.save(); path(g); g.clip(); glassDay(g, x, y, w, h, r, o); g.restore();
    const bars = (c, col) => { c.strokeStyle = col; c.lineWidth = lw; path(c); c.stroke(); c.beginPath(); const V = (f, a = 0, b = 1) => { c.moveTo(x + w * f, y + h * a); c.lineTo(x + w * f, y + h * b); }, H = (f, a = 0, b = 1) => { c.moveTo(x + w * a, y + h * f); c.lineTo(x + w * b, y + h * f); };
      if (kind === 'loft' || kind === 'archloft') { for (let i = 1; i < 4; i++) V(i / 4, kind === 'loft' ? 0 : .14); for (let i = 1; i < 3; i++) H(i / 3); }
      else if (kind === 'georgian') { V(1 / 3); V(2 / 3); H(.25); H(.5); H(.75); }
      else if (kind === 'ribbon' || kind === 'deco') { V(1 / 3); V(2 / 3); if (kind === 'deco') H(.2); }
      else if (kind === 'square') V(.34);
      else if (kind === 'tall') { H(.26); V(.5, .26); }
      else if (kind === 'round') { H(w / 2 / h); V(.5); }
      else if (kind === 'curtain') { V(.5); }
      else if (kind === 'sash' || arc) { H(.5); V(.5); }
      c.stroke(); };
    bars(g, o.frame || '#ece8de');
    if (o.lit && gl) { const hue = hueOf(r, o.office, o.own), k = gl.getTransform().a;
      gl.save(); gl.globalAlpha = .34; gl.shadowColor = `rgb(${hue})`; gl.shadowBlur = Math.max(2, w * .34 * k); gl.fillStyle = `rgb(${hue})`; path(gl); gl.fill(); gl.restore();
      gl.save(); path(gl); gl.clip(); lightIn(gl, x, y, w, h, r, o.office, hue); gl.restore(); bars(gl, '#17130f'); }
  }

  /* ---------------- the sheet of single windows, for every wall you cannot walk up to ---------------- */
  const CW = low ? 64 : 128, CHh = low ? 84 : 168, SHh = low ? 118 : 236, COLS = 16, AW = CW * COLS, AH = low ? 1024 : 2048, uc = CW / BAY;
  const STY = [
    { mat: 'brick', kind: 'sash', win: [.27, .2, .46, .6], trim: '#efe9dc' },
    { mat: 'brick', kind: 'arch', win: [.27, .2, .46, .6], trim: '#e2dacb' },
    { mat: 'stone', kind: 'tall', win: [.3, .13, .4, .72], trim: '#f6f2e8' },
    { mat: 'brick', kind: 'pair', win: [.13, .2, .74, .58], trim: '#efe9dc' },
    { mat: 'iron', kind: 'loft', win: [.1, .15, .8, .68], trim: '#f6f6f6' },
    { mat: 'concrete', kind: 'ribbon', win: [0, .3, 1, .44], office: 1 },
    { mat: 'glass', kind: 'curtain', win: [.02, .03, .96, .8], office: 1 },
    { mat: 'concrete', kind: 'square', win: [.2, .24, .6, .5], office: 1 },
    { mat: 'stone', kind: 'deco', win: [.22, .1, .56, .7], trim: '#f8f4ea', office: 1 },
    { mat: 'brick', kind: 'blank' },
  ], BLANK = 9, SHOPROW = 10;
  const NEUT = { brick: '#f1ebe4', stone: '#f0eee8', concrete: '#e2e2de', iron: '#eaeaea', glass: '#d2dde6' };
  const TINT = {
    brick: ['#a5493a', '#8a3a30', '#7a4a3c', '#b98a5e', '#d9c9a8', '#9a958e', '#ece6da', '#5a3a34', '#c4703f', '#8c6a52', '#b7a58c', '#6f7c8c', '#a9b59a', '#39373a'],
    stone: ['#d9d2c0', '#c4bcaa', '#e6e0d2', '#a9a294', '#b9a98c', '#cfc8bd', '#8f8b84'],
    concrete: ['#b9b8b2', '#9a9994', '#cfcdc4', '#8d8f93', '#a8a294'],
    iron: ['#e8e4da', '#2a2a30', '#5a6a5e', '#7a3a34', '#c9b88a', '#3b4654', '#9aa3a8'],
    glass: ['#7fa8bd', '#5f8f9a', '#8aa7c4', '#6a8f86', '#a89574', '#4f6e8c', '#9db5c4', '#59707e'],
  };
  const atlasB = mk(AW, AH), atlasL = mk(AW, AH), ga = atlasB.getContext('2d'), gla = atlasL.getContext('2d');
  ga.fillStyle = '#8a8884'; ga.fillRect(0, 0, AW, AH);
  STY.forEach((st, s) => { for (let v = 0; v < COLS; v++) { const X = v * CW, Y = s * CHh, r = R(1000 + s * 97 + v * 13), o = { r, u: uc, trim: st.trim, frame: st.kind === 'loft' ? pk(r, ['#17171a', '#2a2a2e', '#f2f0ea']) : st.office ? '#2c2f33' : pk(r, ['#f2efe6', '#f2efe6', '#3a2e26', '#2f4a3c', '#1f1f22']), lit: v > 0, office: st.office };
    wallMat(ga, X, Y, CW, CHh, uc, st.mat, NEUT[st.mat]);
    ga.save(); ga.beginPath(); ga.rect(X, Y, CW, CHh); ga.clip(); gla.save(); gla.beginPath(); gla.rect(X, Y, CW, CHh); gla.clip();
    if (st.kind === 'blank') { const q = v % 8;   /* the side of a house: mostly plain, now and then a small window, a vent, a patch laid in other brick */
      if (q === 2) win(ga, null, X + CW * .56, Y + CHh * .3, CW * .24, CHh * .34, 'plain', { ...o, lit: 0, frame: '#3a342e' });
      else if (q === 5 && v > 8) { ga.fillStyle = 'rgba(90,90,96,.9)'; ga.fillRect(X + CW * .3, Y + CHh * .4, CW * .22, CHh * .12); ga.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) ga.fillRect(X + CW * .32, Y + CHh * (.42 + i * .025), CW * .18, 1); }
    }
    else if (st.kind === 'curtain') { ga.fillStyle = 'rgba(40,52,64,.55)'; ga.fillRect(X, Y + CHh * .83, CW, CHh * .17); win(ga, gla, X + st.win[0] * CW, Y + st.win[1] * CHh, st.win[2] * CW, st.win[3] * CHh, 'curtain', o); ga.fillStyle = 'rgba(236,240,244,.9)'; ga.fillRect(X, Y, Math.max(1, CW * .03), CHh); ga.fillRect(X, Y + CHh * .82, CW, Math.max(1, CHh * .02)); }
    else { if (st.kind === 'ribbon') { ga.fillStyle = 'rgba(0,0,0,.1)'; ga.fillRect(X, Y + CHh * .76, CW, CHh * .03); } if (st.kind === 'deco') { ga.fillStyle = 'rgba(70,56,40,.5)'; ga.fillRect(X + CW * .22, Y + CHh * .82, CW * .56, CHh * .18); ga.fillRect(X + CW * .22, Y, CW * .56, CHh * .08); ga.fillStyle = 'rgba(255,255,255,.2)'; ga.fillRect(X, Y, CW * .09, CHh); ga.fillRect(X + CW * .91, Y, CW * .09, CHh); }
      if (st.kind === 'loft') { ga.fillStyle = 'rgba(255,255,255,.18)'; ga.fillRect(X, Y, CW * .07, CHh); ga.fillRect(X + CW * .93, Y, CW * .07, CHh); ga.fillStyle = 'rgba(0,0,0,.16)'; ga.fillRect(X, Y + CHh * .86, CW, CHh * .04); }
      win(ga, gla, X + st.win[0] * CW, Y + st.win[1] * CHh, st.win[2] * CW, st.win[3] * CHh, st.kind, o);
      if (!st.office && v % 5 === 3) { const ax = X + (st.win[0] + st.win[2] * .16) * CW, ay = Y + (st.win[1] + st.win[3] * .64) * CHh, aw = st.win[2] * CW * .68, ah = st.win[3] * CHh * .34; for (const c of [ga, gla]) { if (c === gla && v === 0) continue; c.fillStyle = '#8b9096'; c.fillRect(ax, ay, aw, ah); c.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 5; i++) c.fillRect(ax + aw * .06, ay + ah * (.12 + i * .17), aw * .88, Math.max(1, ah * .05)); } }   /* an air conditioner in the window */
      if (!st.office && v % 7 === 5) { const bx = X + (st.win[0] - .03) * CW, by = Y + (st.win[1] + st.win[3]) * CHh - CHh * .03, bw = (st.win[2] + .06) * CW; ga.fillStyle = '#5a4030'; ga.fillRect(bx, by, bw, CHh * .05); for (let i = 0; i < 7; i++) { ga.fillStyle = pk(r, ['#e84a6a', '#ffd23a', '#f4f1e8', '#c44ad8', '#3f8f48', '#3f8f48']); ga.beginPath(); ga.arc(bx + bw * (.08 + i * .14), by - CHh * .012, CW * .035, 0, 7); ga.fill(); } } }   /* a box of flowers on the sill */
    ga.restore(); gla.restore(); } });
  /* the row of small shops for the streets beyond: a name board, a window with its shelves, a door; some shut */
  const SHOPN = ['ÉPICERIE', 'SOULIERS', 'PÂTISSERIE', 'LIVRES', 'TAILLEUR', 'CHAPEAUX', 'THÉ', 'VÉLOS', 'CLÉS', 'FLEURS', 'PHOTO', 'LUNETTES', 'CAFÉ', 'QUINCAILLERIE', 'ONGLES', 'JOUETS'];
  for (let v = 0; v < COLS; v++) { const X = v * CW, Y = SHOPROW * CHh, r = R(5000 + v * 31), Hs = SHh, hue = Math.floor(r() * 360), board = `hsl(${hue},${30 + r() * 45}%,${20 + r() * 30}%)`, shut = v % 8 === 7, col = pk(r, ['255,206,140', '255,170,110', '170,220,255', '255,120,150', '190,255,200', '255,240,210']);
    ga.fillStyle = pk(r, ['#4a4a4e', '#6a5a4e', '#3e4a54', '#7a7268', '#55524e', '#8a8478']); ga.fillRect(X, Y, CW, Hs);
    const name = c => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Hs * .1}px ${BLACK}`; c.fillText(SHOPN[v], X + CW / 2, Y + Hs * .115, CW * .84); };
    ga.fillStyle = board; ga.fillRect(X + CW * .02, Y + Hs * .03, CW * .96, Hs * .16); ga.fillStyle = 'rgba(255,255,255,.92)'; name(ga);
    const wx = X + CW * .07, wy = Y + Hs * .25, ww = CW * .86, wh = Hs * .64, door = r() < .5 ? 0 : 1, dw = ww * .32, dx = door ? wx + ww - dw : wx, sx = door ? wx : wx + dw, sw = ww - dw;
    const goods = c => { for (let k = 0; k < 3; k++) { const sy = wy + wh * (.42 + k * .2); c.fillStyle = c === ga ? 'rgba(60,44,30,.85)' : 'rgba(30,22,14,.8)'; c.fillRect(sx + sw * .06, sy, sw * .88, Math.max(1, Hs * .012)); for (let x = sx + sw * .1; x < sx + sw * .88;) { const iw = sw * (.07 + r() * .1), ih = wh * (.05 + r() * .1); c.fillStyle = c === ga ? `hsl(${Math.floor(r() * 360)},${40 + r() * 40}%,${40 + r() * 30}%)` : `rgba(26,18,12,${.5 + r() * .3})`; c.fillRect(x, sy - ih, iw, ih); x += iw + sw * (.02 + r() * .05); } } };
    if (shut) { ga.fillStyle = '#9a9ea3'; ga.fillRect(wx, wy, ww, wh); ga.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = wy; yy < wy + wh; yy += Hs * .03) ga.fillRect(wx, yy, ww, 1); if (v === 15) { ga.strokeStyle = '#d84a8a'; ga.lineWidth = Math.max(1, CW * .03); ga.beginPath(); ga.moveTo(wx + ww * .2, wy + wh * .7); ga.bezierCurveTo(wx + ww * .4, wy + wh * .3, wx + ww * .5, wy + wh * .9, wx + ww * .8, wy + wh * .5); ga.stroke(); } }
    else { ga.save(); ga.beginPath(); ga.rect(wx, wy, ww, wh); ga.clip(); glassDay(ga, wx, wy, ww, wh, r, { office: 1 }); goods(ga); punch(ga, wx, wy, ww, wh); ga.restore();
      ga.strokeStyle = '#1c1d20'; ga.lineWidth = Math.max(1, CW * .025); ga.strokeRect(dx, wy, dw, wh); ga.strokeRect(wx, wy, ww, wh); ga.fillStyle = '#c9b27a'; ga.fillRect(dx + (door ? dw * .12 : dw * .78), wy + wh * .5, Math.max(1, CW * .02), wh * .12);
      if (r() < .5) { const n = 6; for (let i = 0; i < n; i++) { ga.fillStyle = i % 2 ? '#f1ece0' : `hsl(${(hue + 30) % 360},55%,38%)`; ga.fillRect(X + i * CW / n, wy - Hs * .025, CW / n + .5, Hs * .1); } ga.fillStyle = 'rgba(0,0,0,.25)'; ga.fillRect(X, wy + Hs * .075, CW, Math.max(1, Hs * .012)); }
      gla.save(); gla.globalAlpha = .4; gla.shadowColor = `rgb(${col})`; gla.shadowBlur = CW * .2; gla.fillStyle = `rgb(${col})`; gla.fillRect(wx, wy, ww, wh); gla.restore(); const lg = gla.createLinearGradient(0, wy, 0, wy + wh); lg.addColorStop(0, `rgba(${col},.98)`); lg.addColorStop(1, `rgba(${col},.62)`); gla.fillStyle = lg; gla.fillRect(wx, wy, ww, wh);
      goods(gla); gla.strokeStyle = '#101114'; gla.lineWidth = Math.max(1, CW * .025); gla.strokeRect(dx, wy, dw, wh); }
    gla.save(); gla.shadowColor = `rgb(${col})`; gla.shadowBlur = CW * .1; gla.fillStyle = `rgba(${col},.95)`; name(gla); gla.restore();
    ga.fillStyle = '#2a2a2c'; ga.fillRect(X, Y + Hs * .93, CW, Hs * .07); }
  const DBG = typeof location !== 'undefined' && /[?&]wdbg/.test(location.search) ? (globalThis.__wdbg = { atlasB: atlasB.toDataURL('image/jpeg', .8), atlasL: atlasL.toDataURL('image/png') }) : null;
  const cellMat = mat(T(atlasB), T(atlasL, true), true);

  const P = [], UVa = [], UVb = [], CO = [], IX = [], KD = []; let nq = 0;
  const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  const cellUV = (row, col, flip) => { const e = .6 / AW, u0 = col * CW / AW + e, u1 = (col + 1) * CW / AW - e, y0 = row === SHOPROW ? SHOPROW * CHh : row * CHh, hh = row === SHOPROW ? SHh : CHh, v1 = 1 - (y0 + .6) / AH, v0 = 1 - (y0 + hh - .6) / AH; return flip ? [u1, v0, u0, v1] : [u0, v0, u1, v1]; };
  const quadC = (ax, az, bx, bz, y0, y1, ua, ub, col, kd = 0) => { const i = nq * 4; nq++; KD.push(kd, kd, kd, kd);
    P.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az); UVa.push(ua[0], ua[1], ua[2], ua[1], ua[2], ua[3], ua[0], ua[3]); UVb.push(ub[0], ub[1], ub[2], ub[1], ub[2], ub[3], ub[0], ub[3]);
    for (let k = 0; k < 4; k++) CO.push(col[0], col[1], col[2]); IX.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  /* how the sun falls on a wall that looks toward (nx, nz): the same by moonlight, fainter */
  const shade = (nx, nz) => .86 + .22 * Math.max(-1, Math.min(1, (nx * sun[0] + nz * sun[2]) / Math.hypot(sun[0], sun[2])));
  /* a look for a house that has none of its own: a row of the sheet, a colour, how many windows are lit */
  const look = (seed, tall) => { const r = R(seed * 7919 + 13), sty = tall ? pk(r, [5, 6, 6, 6, 8, 7, 2]) : pk(r, [0, 0, 1, 1, 2, 3, 3, 4, 4, 7, 8, 5]), t = lin(pk(r, TINT[STY[sty].mat])), j = () => .9 + r() * .2; return { sty, tint: [t[0] * j(), t[1] * j(), t[2] * j()], lit: .16 + r() * .34, r }; };
  const lookOf = id => { const sp = SPEC[id] || SPEC.later, sty = KIN[sp.kind] ?? 0, n = lin(NEUT[STY[sty].mat]), w = lin(sp.wall); return { sty, tint: [Math.min(1.6, w[0] / n[0]), Math.min(1.6, w[1] / n[1]), Math.min(1.6, w[2] / n[2])], lit: sp.lit * .8, r: R(hash(id) + 5) }; };
  /* a wall from (x0,z0) to (x1,z1), y0..y1, seen from the side its left-hand normal points to; o.blank: no windows; o.coarse: one sheet window to two (or that many) bays and floors, for what is far off */
  const face = (x0, z0, x1, z1, y0, y1, L, o = {}) => { const len = Math.hypot(x1 - x0, z1 - z0), k = o.coarse === true ? 2 : o.coarse || 1, nb = Math.max(1, Math.round(len / (BAY * k))), nf = Math.max(1, Math.round((y1 - y0) / (FL * k))), dx = (x1 - x0) / nb, dz = (z1 - z0) / nb, dy = (y1 - y0) / nf, r = L.r, sh = shade(-(z1 - z0) / len, (x1 - x0) / len) * (o.dim || 1); const km = STY[L.sty].mat, kd = o.blank ? (km === 'brick' || km === 'glass' || km === 'iron' ? (L.tint[0] * 97 % 1 < .5 ? 1 : 2) : KINDS[km]) : km === 'brick' ? (L.tint[0] * 97 % 1 < .5 ? 1 : 2) : KINDS[km];
    const sty = o.blank ? BLANK : L.sty, col = [L.tint[0] * sh, L.tint[1] * sh, L.tint[2] * sh];
    for (let f = 0; f < nf; f++) for (let b = 0; b < nb; b++) { const flip = r() < .5, lv = !o.blank && r() < L.lit ? 1 + Math.floor(r() * (COLS - 1)) : 0;
      quadC(x0 + dx * b, z0 + dz * b, x0 + dx * (b + 1), z0 + dz * (b + 1), y0 + dy * f, y0 + dy * (f + 1), cellUV(sty, Math.floor(r() * COLS), flip), cellUV(lv ? sty : BLANK, lv, flip), col, kd); } };
  const hand = [], deal = R(31337); const nextShop = () => { if (!hand.length) { for (let i = 0; i < COLS; i++) hand.push(i); for (let i = COLS - 1; i > 0; i--) { const j = Math.floor(deal() * (i + 1)); [hand[i], hand[j]] = [hand[j], hand[i]]; } } return hand.pop(); };
  const shopRow = (x0, z0, x1, z1, seed) => { const len = Math.hypot(x1 - x0, z1 - z0), nb = Math.max(1, Math.round(len / BAY)), dx = (x1 - x0) / nb, dz = (z1 - z0) / nb, r = R(seed * 31 + 7), sh = shade(-(z1 - z0) / len, (x1 - x0) / len);
    for (let b = 0; b < nb; b++) { const v = nextShop(), flip = false, t = .8 + r() * .28, c = [t * sh * (.9 + r() * .2), t * sh * (.9 + r() * .2), t * sh * (.9 + r() * .2)];
      quadC(x0 + dx * b, z0 + dz * b, x0 + dx * (b + 1), z0 + dz * (b + 1), 0, GF, cellUV(SHOPROW, v, flip), r() < .88 ? cellUV(SHOPROW, v, flip) : cellUV(BLANK, 0, flip), c, 9); } };

  /* ---------------- a front of its own for each house on the walkable blocks ---------------- */
  const fronts = [];
  function paintFront(g, gl, W, H, u, lot, sp, r) {
    const nF = lot.floors, fh = H / nF, nb = sp.bays || Math.max(2, Math.round(lot.w / 2.7)), edge = (sp.piers ? .3 : .55) * u, bw = (W - edge * 2) / nb, top = (sp.cornice === 'coping' ? .28 : .62) * u;
    wallMat(g, 0, 0, W, H, u, sp.mat, sp.wall, r); mottle(g, 0, 0, W, H, r, 14 + nF * 2);
    { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(20,16,12,.16)'); gr.addColorStop(.25, 'rgba(20,16,12,0)'); gr.addColorStop(.8, 'rgba(255,250,240,0)'); gr.addColorStop(1, 'rgba(255,250,240,.07)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    const skip = new Set(), cell = (f, b) => f + ':' + b, sills = [];
    /* what is painted or hung on the wall, before the windows */
    if (sp.mural === 'banner') { const b0 = Math.floor(nb / 2), x = edge + b0 * bw + bw * .04, w = bw * .92, y = fh * .14, h = fh * 1.72; skip.add(cell(0, b0)); skip.add(cell(1, b0));
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + u * .08, y + u * .1, w, h); const bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, '#4a2f9a'); bg.addColorStop(1, '#1d2a6e'); g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = '#ffd23a'; g.lineWidth = Math.max(2, u * .06); g.strokeRect(x + u * .08, y + u * .08, w - u * .16, h - u * .16);
      const star = (cx, cy, rad, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rad * .45 : rad; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.fill(); };
      for (let i = 0; i < 12; i++) star(x + w * (.1 + r() * .8), y + h * (.06 + r() * .88), u * (.05 + r() * .09), i % 3 ? '#ffe27a' : '#ff9ad8'); star(x + w / 2, y + h * .2, u * .42, '#ffd23a');
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${u * .46}px ${SCRIPT}`; g.fillText('La Magie', x + w / 2, y + h * .43, w * .9); g.font = `700 ${u * .3}px ${SCRIPT}`; g.fillText(globalThis.__lang && __lang.lang() !== 'fr' ? '' : 'de', x + w / 2, y + h * .54, w * .9); g.font = `900 ${u * .44}px ${BLACK}`; g.fillStyle = '#ff9ad8'; g.fillText('PLUUUME', x + w / 2, y + h * .67, w * .9);
      g.fillStyle = '#fff'; g.font = `600 ${u * .2}px ${SANS}`; g.fillText('calcul · mots · magie', x + w / 2, y + h * .82, w * .9);
      gl.save(); gl.globalAlpha = .9; gl.drawImage(g.canvas, x, y, w, h, x, y, w, h); gl.restore(); }   /* lit at night: the name must be read at any hour */
    if (sp.mural === 'vinyl') { const cx = edge + bw * 1.0, cy = fh * 1.0, rad = Math.min(bw * .95, fh * .95); for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) skip.add(cell(f, b));
      g.fillStyle = '#15130f'; g.beginPath(); g.arc(cx, cy, rad, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1; for (let q = rad * .42; q < rad * .97; q += rad * .045) { g.beginPath(); g.arc(cx, cy, q, 0, 7); g.stroke(); }
      g.fillStyle = '#c8321e'; g.beginPath(); g.arc(cx, cy, rad * .36, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(cx, cy, rad * .05, 0, 7); g.fill(); g.fillStyle = '#fff3d6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${rad * .13}px ${BLACK}`; g.fillText('TOURNE-VILLE', cx, cy - rad * .16); g.font = `700 ${rad * .08}px ${SANS}`; g.fillText('33⅓ TOURS', cx, cy + rad * .18);
      g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rad * .97, -1.1, -.7); g.closePath(); g.fill(); }
    if (sp.mural === 'numbers') { const f0 = 0, y = f0 * fh + fh * .08, h = fh * .84; for (let b = 0; b < nb; b++) skip.add(cell(0, b)); g.fillStyle = '#fff6dc'; g.fillRect(edge, y, W - edge * 2, h); g.strokeStyle = '#7a5cff'; g.lineWidth = Math.max(2, u * .08); g.strokeRect(edge, y, W - edge * 2, h);
      const sym = ['7', '×', '8', '=', '56'], cols = ['#ff5a4a', '#7a5cff', '#1f9a6a', '#ff9a1f', '#2a7ad8']; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * .66}px ${BLACK}`; sym.forEach((s, i) => { g.fillStyle = cols[i]; g.fillText(s, edge + (W - edge * 2) * (i + .5) / 5 + (i === 4 ? u * .2 : 0), y + h * .54, (W - edge * 2) / 5); }); gl.save(); gl.globalAlpha = .7; gl.drawImage(g.canvas, edge, y, W - edge * 2, h, edge, y, W - edge * 2, h); gl.restore(); }
    if (sp.mural === 'stripe') { const x = edge + (nb - 1) * bw + bw * .2, w = bw * .6; for (let f = 0; f < nF; f++) skip.add(cell(f, nb - 1)); ['#1f7a3d', '#f4ead8', '#b3201c'].forEach((c, i) => { g.fillStyle = c; g.globalAlpha = .88; g.fillRect(x + i * w / 3, fh * .3, w / 3, H - fh * .6); }); g.globalAlpha = 1;
      g.save(); g.translate(x + w / 2, H / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#2a1a14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${w * .34}px ${BLACK}`; g.fillText('P I Z Z A   ·   À   L A   P O I N T E', 0, 0, H * .8); g.restore(); }
    if (sp.mural === 'fins') { for (let f = 0; f < nF; f++) for (let b = 0; b < nb; b++) if (!(f === 0 && (b === 0 || b === nb - 1))) skip.add(cell(f, b));
      const n = 15; for (let i = 0; i < n; i++) { const x = edge + (W - edge * 2) * (i + .5) / n, t = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), hh = H * (.5 + t * .46); g.fillStyle = i % 2 ? sp.trim : '#f3ead2'; g.fillRect(x - u * .16, H - hh, u * .32, hh); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + u * .16, H - hh, u * .07, hh); }
      for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#f3ead2' : sp.trim; g.fillRect(0, H * (.8 + k * .05), W, H * .02); }
      gl.save(); for (let i = 0; i < n; i++) { const x = edge + (W - edge * 2) * (i + .5) / n, t = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), hh = H * (.5 + t * .46), lg = gl.createLinearGradient(0, H, 0, H - hh); lg.addColorStop(0, 'rgba(255,170,110,.5)'); lg.addColorStop(1, 'rgba(255,170,110,0)'); gl.fillStyle = lg; gl.fillRect(x - u * .16, H - hh, u * .32, hh); } gl.restore(); }
    if (sp.mural === 'banners' && !FLAT) { [['DINOSAURES', '#b3421c'], ['PLANÈTES', '#1f3f8a'], ['MERVEILLES', '#1f7a5a']].forEach(([t, c], i) => { const b = [0, Math.floor(nb / 2), nb - 1][i], x = edge + b * bw + bw * .22, w = bw * .56, y = fh * (nF - 3) + fh * .1, h = fh * 2.6; for (let f = nF - 3; f < nF; f++) skip.add(cell(f, b));
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + u * .07, y + u * .08, w, h); g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, y, w, h * .12); g.save(); g.translate(x + w / 2, y + h * .56); g.rotate(-Math.PI / 2); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${w * .46}px ${BLACK}`; g.fillText(t, 0, 0, h * .8); g.restore(); }); }
    /* piers, the bands between floors, the stones at the corners */
    if (sp.piers) for (let i = 0; i <= nb; i++) { const x = edge + i * bw, pw = (sp.kind === 'deco' ? .46 : .34) * u; g.fillStyle = sp.trim; g.fillRect(x - pw / 2, 0, pw, H); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + pw / 2, 0, Math.max(1, u * .05), H); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x - pw / 2, 0, Math.max(1, u * .04), H); }
    for (let f = 1; f < nF; f++) { const y = f * fh; if (sp.belt && f % sp.belt === 0) { g.fillStyle = sp.trim; g.fillRect(0, y - u * .12, W, u * .24); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y + u * .12, W, Math.max(1, u * .05)); } else if (sp.mat === 'iron' || sp.mat === 'glass' || sp.kind === 'deco') { g.fillStyle = sp.spandrel || 'rgba(0,0,0,.14)'; g.fillRect(sp.spandrel ? edge : 0, y - u * (sp.spandrel ? .42 : .1), sp.spandrel ? W - edge * 2 : W, u * (sp.spandrel ? .84 : .2)); if (sp.spandrel && sp.piers) for (let i = 0; i <= nb; i++) { g.fillStyle = sp.trim; g.fillRect(edge + i * bw - u * .23, y - u * .43, u * .46, u * .86); } } }
    if (sp.quoins) for (let y = 0, j = 0; y < H; y += u * .34, j++) { g.fillStyle = sp.trim; const w = u * (j % 2 ? .34 : .52); g.fillRect(0, y + 1, w, u * .34 - 2); g.fillRect(W - w, y + 1, w, u * .34 - 2); }
    if (sp.band) { const [t, bg, fg] = sp.band, y = fh * (nF - 1) - u * .34; g.fillStyle = bg; g.fillRect(0, y, W, u * .68); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${u * .4}px ${SERIF}`; g.fillText(t, W / 2, y + u * .36, W * .9); gl.save(); gl.globalAlpha = .5; gl.fillStyle = '#ffd9a0'; gl.fillRect(0, y, W, u * .68); gl.restore(); gl.fillStyle = '#1a140c'; gl.textAlign = 'center'; gl.textBaseline = 'middle'; gl.font = `700 ${u * .4}px ${SERIF}`; gl.fillText(t, W / 2, y + u * .36, W * .9); }
    /* the windows, floor by floor from the roof down */
    for (let f = 0; f < nF; f++) for (let b = 0; b < nb; b++) { if (skip.has(cell(f, b))) continue;
      const cx = edge + (b + .5) * bw, ww = bw * sp.ww * (sp.kind === 'curtain' ? .97 : 1), wh = fh * sp.wh * (sp.kind === 'curtain' ? .82 : 1), x = cx - ww / 2, y = f * fh + (sp.kind === 'curtain' ? fh * .04 : (fh - wh) * (sp.kind === 'port' ? .5 : .46)), lit = r() < sp.lit;
      if (sp.mural === 'boards' && r() < .3) { g.fillStyle = '#b58c54'; g.fillRect(x, y, ww, wh); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 1; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(x, y + wh * i / 3); g.lineTo(x + ww, y + wh * i / 3); g.stroke(); } g.fillStyle = 'rgba(40,30,20,.25)'; g.fillRect(x, y, ww, wh * .08); continue; }
      win(g, gl, x, y, ww, wh, sp.kind, { r, u, trim: sp.mat === 'glass' || sp.mat === 'panel' ? null : sp.trim, frame: sp.frame, lit, office: sp.mat === 'glass' || sp.kind === 'deco' || sp.kind === 'square', own: sp.glowIn && r() < .6 ? sp.glowIn : null });
      sills.push([x, y + wh, ww]); (lot.rel ??= { sp, top: top / u, edge: edge / u, bw: bw / u, nb, wins: [] }).wins.push([x / u, (x + ww) / u, lot.h - (y + wh) / u, lot.h - y / u, lit, f, b]);
      if (sp.ac && r() < sp.ac) { const ax = x + ww * .16, ay = y + wh * .66, aw = ww * .68, ah = wh * .32; for (const c of lit ? [g, gl] : [g]) { c.fillStyle = '#8b9096'; c.fillRect(ax, ay, aw, ah); c.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 5; i++) c.fillRect(ax + aw * .06, ay + ah * (.12 + i * .17), aw * .88, Math.max(1, ah * .05)); } g.fillStyle = 'rgba(30,24,20,.3)'; g.fillRect(ax + aw * .3, ay + ah, aw * .12, fh * .3); }
      if (sp.boxes && r() < sp.boxes) { const bx = x - ww * .05, by = y + wh - u * .02, bw2 = ww * 1.1; g.fillStyle = '#4a3324'; g.fillRect(bx, by, bw2, u * .16); for (let i = 0; i < 9; i++) { g.fillStyle = pk(r, ['#e84a6a', '#ffd23a', '#f4f1e8', '#c44ad8', '#ff7a3a', '#3f8f48', '#3f8f48', '#2f7a3a']); g.beginPath(); g.arc(bx + bw2 * (.06 + i * .11), by - u * (.02 + r() * .08), u * (.07 + r() * .05), 0, 7); g.fill(); } }
      if (sp.awn && f > 0) { const n = 6, aw = ww * 1.14, ax = x - ww * .07; for (let i = 0; i < n; i++) { g.fillStyle = sp.awn[i % 2]; g.beginPath(); g.moveTo(ax + aw * i / n, y - u * .12); g.lineTo(ax + aw * (i + 1) / n, y - u * .12); g.lineTo(ax + aw * (i + 1) / n, y + wh * .2); g.lineTo(ax + aw * i / n, y + wh * .2); g.closePath(); g.fill(); } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(ax, y + wh * .2, aw, Math.max(1, u * .05)); } }
    if (sp.fins) for (let f = 0; f <= nF; f++) { g.fillStyle = sp.trim; g.fillRect(0, f * fh - u * .09, W, u * .18); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, f * fh + u * .09, W, Math.max(1, u * .05)); }
    /* stains run down from the sills */
    for (const [x, y, w] of sills) if (r() < .3) { const len = u * (.4 + r() * 1.1), sx = x + r() * w * .8, gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(26,20,16,.2)'); gr.addColorStop(1, 'rgba(26,20,16,0)'); g.fillStyle = gr; g.fillRect(sx, y + u * .1, u * (.06 + r() * .16), len); }
    /* old lettering painted on the brick, a small lit sign upstairs */
    if (sp.ghost && !FLAT) { const f = Math.max(1, Math.floor(nF / 2)), y = f * fh; g.save(); g.globalAlpha = .34; g.fillStyle = '#f4ecd8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${u * .52}px ${BLACK}`; g.fillText(sp.ghost, W / 2, y, W * .86); g.globalAlpha = .1; for (let i = 0; i < 40; i++) { g.fillStyle = sp.wall; g.fillRect(W * r(), y - u * .3 + r() * u * .6, u * (.2 + r()), u * .05); } g.restore(); }
    if (sp.neon && !FLAT) { const [t, col] = sp.neon, f = nF - 1, b = nb - 1, x = edge + b * bw + bw * .1, w = bw * .8, y = f * fh - u * .28, h = u * .56; g.fillStyle = '#121214'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.55)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * .62}px ${BLACK}`; g.fillText(t, x + w / 2, y + h * .54, w * .88);
      gl.fillStyle = '#0c0c0e'; gl.fillRect(x, y, w, h); gl.save(); gl.shadowColor = col; gl.shadowBlur = h * .6 * gl.getTransform().a; gl.fillStyle = col; gl.textAlign = 'center'; gl.textBaseline = 'middle'; gl.font = `900 ${h * .62}px ${BLACK}`; gl.fillText(t, x + w / 2, y + h * .54, w * .88); gl.fillText(t, x + w / 2, y + h * .54, w * .88); gl.restore(); }
    if (sp.mural === 'ivy') { for (const side of [0, 1]) { let x = side ? W - u * .3 : u * .3, y = H; const n = 260 + Math.floor(r() * 200); for (let i = 0; i < n; i++) { x += (r() - (side ? .58 : .42)) * u * .5; y -= r() * u * .34; if (y < H * .12 || x < 0 || x > W) { x = side ? W - u * r() * 2 : u * r() * 2; y = H - r() * H * .3; } g.fillStyle = pk(r, ['#2f5e34', '#3a7240', '#27502c', '#4a8a4a', '#5a3a2a']); g.beginPath(); g.ellipse(x, y, u * (.1 + r() * .12), u * (.07 + r() * .08), r() * 3, 0, 7); g.fill(); } } }
    if (sp.mural === 'net') { g.fillStyle = 'rgba(40,110,70,.5)'; g.fillRect(0, fh * .5, W, H - fh * .5); g.strokeStyle = 'rgba(20,60,40,.35)'; g.lineWidth = 1; for (let x = 0; x < W; x += u * .25) { g.beginPath(); g.moveTo(x, fh * .5); g.lineTo(x, H); g.stroke(); } for (let y = fh * .5; y < H; y += u * .25) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.strokeStyle = '#c9cdd2'; g.lineWidth = Math.max(1, u * .06); for (let x = u * .2; x < W; x += u * 2.2) { g.beginPath(); g.moveTo(x, fh * .4); g.lineTo(x, H); g.stroke(); } for (let f = 0; f <= nF; f++) { const y = Math.max(fh * .4, f * fh - u * .2); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillStyle = '#8a6a44'; g.fillRect(0, y + u * .05, W, u * .09); }
      g.fillStyle = '#ffd21f'; g.fillRect(W * .3, fh * 1.6, W * .4, u * .7); g.fillStyle = '#15120c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${u * .4}px ${BLACK}`; g.fillText('RÉNOVATION', W / 2, fh * 1.6 + u * .37, W * .36); }
    if (sp.mural === 'crown') { const h = fh * 1.1, lg = gl.createLinearGradient(0, h, 0, 0); lg.addColorStop(0, 'rgba(255,214,140,0)'); lg.addColorStop(1, 'rgba(255,214,140,.55)'); gl.fillStyle = lg; gl.fillRect(0, 0, W, h); g.fillStyle = sp.trim; for (let i = 0; i < nb * 3; i++) g.fillRect(edge + (W - edge * 2) * (i + .5) / (nb * 3) - u * .05, 0, u * .1, fh * .5); }
    /* the top of the wall */
    const cc = sp.corniceCol || sp.trim;
    if (sp.cornice === 'bracket' || sp.cornice === 'dentil' || sp.cornice === 'corbel') { g.fillStyle = cc; g.fillRect(0, 0, W, top); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, top, W, Math.max(2, u * .1)); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 0, W, u * .1);
      const step = (sp.cornice === 'bracket' ? .62 : sp.cornice === 'dentil' ? .2 : .32) * u; for (let x = step * .3; x < W; x += step) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, top * (sp.cornice === 'bracket' ? .35 : .55), step * (sp.cornice === 'bracket' ? .28 : .5), top * (sp.cornice === 'bracket' ? .75 : .4)); } }
    else if (sp.cornice === 'deco') { g.fillStyle = cc; g.fillRect(0, 0, W, top); g.fillStyle = 'rgba(0,0,0,.22)'; for (let x = 0; x < W; x += u * .5) { g.beginPath(); g.moveTo(x, top); g.lineTo(x + u * .25, top * .25); g.lineTo(x + u * .5, top); g.closePath(); g.fill(); } g.fillRect(0, top, W, Math.max(2, u * .08)); }
    else { g.fillStyle = cc; g.fillRect(0, 0, W, top); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, top, W, Math.max(1, u * .06)); }
    /* the street's own glow on the lowest floor, at night */
    { const lg = gl.createLinearGradient(0, H, 0, H - fh * 1.2); lg.addColorStop(0, 'rgba(255,190,120,.12)'); lg.addColorStop(1, 'rgba(255,190,120,0)'); gl.fillStyle = lg; gl.fillRect(0, H - fh * 1.2, W, fh * 1.2); }
  }
  const front = lot => { const sp = SPEC[lot.id] || SPEC.later, Hm = lot.floors * FL, u = Math.min(low ? 24 : lot.floors <= 6 ? 48 : 36, 2040 / Hm, 2040 / lot.w), W = Math.round(lot.w * u), H = Math.round(Hm * u), LS = .5;
    const cv = mk(W, H), lv = mk(W * LS, H * LS), g = cv.getContext('2d'), gl = lv.getContext('2d'); gl.scale(lv.width / W, lv.height / H);
    try { paintFront(g, gl, W, H, u, lot, sp, R(hash(lot.id) + 99)); } catch (e) { console.warn('city: front ' + lot.id, e); }
    const xa = lot.side < 0 ? lot.x0 : lot.x1, xb = lot.side < 0 ? lot.x1 : lot.x0, z = lot.zf, geo = new THREE.BufferGeometry(), uv = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1];
    geo.setAttribute('position', new THREE.Float32BufferAttribute([xa, GF, z, xb, GF, z, xb, lot.h, z, xa, GF, z, xb, lot.h, z, xa, lot.h, z], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('uvL', new THREE.Float32BufferAttribute(uv, 2)); { const k = sp.mat === 'brick' ? 1 + hash(sp.wall) % 2 : KINDS[sp.mat] || 0; geo.setAttribute('aKind', new THREE.Float32BufferAttribute([k, k, k, k, k, k], 1)); }
    /* Dec 2026: on a phone a front and its lights go to the chip only when the house is looked at, painted again by the same hand (lean.js); the windows it notes down the first time are not noted twice */
    const tA = T(cv, false, true), tB = T(lv, true, true), lw = lv.width, lh = lv.height;
    if (HAND && !laterAll([[tA, cv], [tB, lv]], (g2, l2) => { l2.scale(lw / W, lh / H); paintFront(g2, l2, W, H, u, Object.assign(Object.create(lot), { rel: { wins: [] } }), sp, R(hash(lot.id) + 99)); })) { letGo(tA, cv, renderer); letGo(tB, lv, renderer); }
    const m = new THREE.Mesh(geo, mat(tA, tB, false)); m.material.color.setScalar(shade(0, -lot.side)); group.add(m); fronts.push(m); return m; };

  /* ---------------- the ground: one long drawing of the avenue, and a soft one of the whole town ---------------- */
  const DW = low ? 2048 : 4096, DH = low ? 128 : 256, DX = 262, DZ = 16;
  /* paving slabs of a metre and a half: a straight joint 12 mm wide, its worn edges, each slab its own shade, now and then a newer one */
  const SLAB = `{ vec2 q = vGw / 1.5, id = floor( q ), f = q - id, e = min( f, 1.0 - f ) * 1.5; vec2 a = fwidth( vGw ); vec2 j = ( 1.0 - smoothstep( vec2( .005 ), vec2( .008 ) + a, e ) ) * min( vec2( 1.0 ), .016 / ( a + .004 ) ); float jo = max( j.x, j.y ), h = layH( id + 11.0 );
	diffuseColor.rgb *= ( h > .95 ? 1.16 : h < .04 ? .86 : .95 + .10 * layH( id + 4.0 ) ) * ( 1.0 - .10 * ( 1.0 - smoothstep( .0, .07, min( e.x, e.y ) ) ) ); diffuseColor.rgb *= 1.0 - .62 * jo;
	vec2 b = ( 1.0 - smoothstep( vec2( .006 ), vec2( .018 ) + a, e ) ) * min( vec2( 1.0 ), .02 / ( a + .004 ) ) * sign( f - .5 ); slN = vec3( b.x, 0.0, b.y ) * .45; }`;
  const ground = ({ snow = false, RW, HALF, CX, CH, crossX }) => { const d = mk(DW, DH), g = d.getContext('2d'), r = R(424242), sx = DW / (DX * 2), sz = DH / (DZ * 2), X = x => (x + DX) * sx, Z = z => (z + DZ) * sz;
    const grey = (v, a = 1) => `rgba(${v},${v},${v},${a})`; g.fillStyle = grey(128); g.fillRect(0, 0, DW, DH);
    const road = (x0, x1, z0, z1) => { g.save(); g.beginPath(); g.rect(X(x0), Z(z0), (x1 - x0) * sx, (z1 - z0) * sz); g.clip();
      const n = (x1 - x0) * (z1 - z0) / 26;
      for (let i = 0; i < n; i++) { const w = (.8 + r() * 5) * sx, h = (.6 + r() * 2.2) * sz, v = r() < .5 ? 82 + Math.floor(r() * 26) : 142 + Math.floor(r() * 36); g.fillStyle = grey(v, .7 + r() * .28); g.fillRect(X(x0) + r() * (x1 - x0) * sx, Z(z0) + r() * (z1 - z0) * sz, r() < .6 ? w : h * sx / sz, r() < .6 ? h : w * sz / sx); }   /* patches where the road was dug up */
      for (let i = 0; i < n * 1.3; i++) { let x = X(x0) + r() * (x1 - x0) * sx, y = Z(z0) + r() * (z1 - z0) * sz; g.strokeStyle = grey(52, .55 + r() * .3); g.lineWidth = .7 + r() * .8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4 + r() * 8; k++) { x += (r() - .4) * sx * 1.6; y += (r() - .5) * sz * 1.1; g.lineTo(x, y); } g.stroke(); }   /* cracks, some sealed with tar */
      for (let i = 0; i < n * .8; i++) { const x = X(x0) + r() * (x1 - x0) * sx, y = Z(z0) + r() * (z1 - z0) * sz, rad = (.2 + r() * .7) * sx, rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, grey(40, .5 + r() * .3)); rg.addColorStop(1, grey(40, 0)); g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }   /* oil */
      g.restore(); };
    road(-DX, DX, -RW, RW); for (const cx of CX) { road(cx - CH, cx + CH, -DZ, -RW); road(cx - CH, cx + CH, RW, DZ); }
    for (const z of [-5.4, -2.6, -1.1, 1.1, 2.6, 5.4]) { const lg = g.createLinearGradient(0, Z(z - .5), 0, Z(z + .5)); lg.addColorStop(0, grey(150, 0)); lg.addColorStop(.5, grey(Math.abs(z) > 5 ? 84 : 150, .3)); lg.addColorStop(1, grey(150, 0)); g.fillStyle = lg; g.fillRect(0, Z(z - .5), DW, sz); }   /* worn pale where the wheels run, dark where the cars stand */
    /* the sidewalks: every slab its own shade, a new one here and there, a cracked one, a dark stain */
    for (const sd of [-1, 1]) for (let x = -DX; x < DX; x += 1.5) { if (CX.some(cx => x + 1.5 > cx - CH - .2 && x < cx + CH + .2)) continue;
      for (let z = RW + .2 - ((RW + .2) % 1.5); z < HALF + 1.5; z += 1.5) { const za = sd > 0 ? z : -z - 1.5, q = r(), v = q < .05 ? 158 + r() * 14 : q < .09 ? 98 + r() * 10 : 119 + r() * 18; g.fillStyle = grey(Math.floor(v)); g.fillRect(X(x), Z(za), 1.5 * sx, 1.5 * sz);
        if (r() < .08) { let px = X(x) + r() * 1.5 * sx, py = Z(za); g.strokeStyle = grey(60, .7); g.lineWidth = .8; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - .5) * sx * .7; py += sz * .375; g.lineTo(px, py); } g.stroke(); }
        if (r() < .12) { const cx2 = X(x) + r() * 1.5 * sx, cy2 = Z(za) + r() * 1.5 * sz, rad = (.15 + r() * .5) * sx, rg = g.createRadialGradient(cx2, cy2, 0, cx2, cy2, rad); rg.addColorStop(0, grey(70, .4)); rg.addColorStop(1, grey(70, 0)); g.fillStyle = rg; g.fillRect(cx2 - rad, cy2 - rad, rad * 2, rad * 2); } }
      const zc = sd * (RW + .45), lg = g.createLinearGradient(0, Z(zc - .5), 0, Z(zc + .5)); lg.addColorStop(0, grey(96, 0)); lg.addColorStop(.5, grey(96, .3)); lg.addColorStop(1, grey(96, 0)); g.fillStyle = lg; g.fillRect(X(x), Z(zc - .5), 1.5 * sx, sz); }
    if (crossX !== undefined) { g.fillStyle = grey(150, .25); g.fillRect(X(crossX - 1.6), Z(-RW), 3.2 * sx, RW * 2 * sz); }
    g.fillStyle = grey(128); g.fillRect(0, 0, DW, 3); g.fillRect(0, DH - 3, DW, 3); g.fillRect(0, 0, 3, DH); g.fillRect(DW - 3, 0, 3, DH);
    if (DBG) DBG.detail = d.toDataURL('image/png');
    const dt = new THREE.CanvasTexture(d); dt.flipY = false; dt.anisotropy = aniso; dt.colorSpace = THREE.NoColorSpace; letGo(dt, d, renderer);
    const m = mk(512, 256), q = m.getContext('2d'); q.fillStyle = grey(128); q.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 256, rad = 6 + r() * 34, dk = r() < .55, rg = q.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, grey(dk ? 78 : 176, .16 + r() * .2)); rg.addColorStop(1, grey(dk ? 78 : 176, 0)); q.fillStyle = rg; q.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    const mt = new THREE.CanvasTexture(m); mt.flipY = false; mt.colorSpace = THREE.NoColorSpace; mt.wrapS = mt.wrapT = THREE.RepeatWrapping; letGo(mt, m, renderer);
    /* (material, metres to one turn of its grain): the grain is laid by where the ground is in the world, so slabs line up with the drawing */
    return (material, per, how = 'layFree( T, UV )') => { material.onBeforeCompile = sh => { relay(THREE, sh, how); sh.uniforms.uMacro = { value: mt }; sh.uniforms.uDetail = { value: dt }; sh.uniforms.uPer = { value: 1 / per };
      const SNOW = !snow ? '' : `{ float az = abs( vGw.y ), dx = 99.0; ${CX.map(c => `dx = min( dx, abs( vGw.x - ( ${c.toFixed(1)} ) ) );`).join(' ')} float av = step( ${(CH + 1).toFixed(1)}, dx ), road = step( az, ${(RW + .1).toFixed(2)} ) + ( 1.0 - av ) * step( ${(RW + .1).toFixed(2)}, az ) * step( dx, ${CH.toFixed(1)} );
	float n = texture2D( uMacro, vGw / 23.0 ).r * .55 + texture2D( uMacro, vGw.yx / 7.3 + .3 ).r * .3 + texture2D( uMacro, vGw / 2.1 ).r * .15; n = ( n - .5 ) * 3.4;
	float lane = road > .5 ? ( az < ${(RW + .1).toFixed(2)} ? max( smoothstep( 4.3, 5.9, az ) * .62, max( ( 1.0 - smoothstep( .1, .75, az ) ) * .34, smoothstep( 1.3, 1.9, az ) * ( 1.0 - smoothstep( 1.9, 2.5, az ) ) * .3 ) ) : smoothstep( 2.6, 4.6, dx ) * .6 ) : max( .2, smoothstep( ${(HALF - 1.1).toFixed(2)}, ${(HALF - .1).toFixed(2)}, az ) * .75 ); lane = max( lane, ( 1.0 - smoothstep( .2, 1.1, abs( az - ${(RW + .5).toFixed(2)} ) ) ) * .8 * av );
	lane *= mix( .25, 1.0, smoothstep( 1.8, 2.8, abs( vGw.x - ( ${(crossX === undefined ? 9999 : crossX).toFixed(2)} ) ) ) ); lane *= az > 30.0 ? 1.3 : 1.0;
	float c = lane + n * .42, s = smoothstep( .42, .56, c ), wet = smoothstep( .16, .42, c ) * ( 1.0 - s ); vec3 sn = mix( vec3( .50, .51, .54 ), vec3( .80, .84, .90 ), smoothstep( .5, .8, c ) * ( road > .5 ? .75 : 1.0 ) ) * ( .9 + .25 * n ); diffuseColor.rgb = mix( diffuseColor.rgb * ( 1.0 - wet * .45 ), sn, s * .96 ); snowAt = s; wetAt = wet; }`;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw;\nuniform float uPer;').replace('#include <uv_vertex>', '#include <uv_vertex>\n\tvGw = ( modelMatrix * vec4( position, 1.0 ) ).xz;\n#ifdef USE_MAP\n\tvMapUv = vGw * uPer;\n#endif\n#ifdef USE_NORMALMAP\n\tvNormalMapUv = vGw * uPer;\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw;\nuniform sampler2D uMacro;\nuniform sampler2D uDetail;\nfloat snowAt = 0.0, wetAt = 0.0; vec3 slN = vec3( 0.0 );')
        .replace('//mapped', `\n\tvec2 gDet = clamp( ( vGw + vec2( ${DX}.0, ${DZ}.0 ) ) / vec2( ${DX * 2}.0, ${DZ * 2}.0 ), 0.001, 0.999 );\n\t${/Slabs/.test(how) ? SLAB : 'diffuseColor.rgb *= texture2D( uDetail, gDet ).rgb * 2.0;'}\n\tdiffuseColor.rgb *= texture2D( uMacro, ( vGw + vec2( 256.0, 128.0 ) ) / vec2( 512.0, 256.0 ) ).rgb * 2.0;\n${groundShade({ RW, HALF, CX, CH })}\n${SNOW}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + groundShine + '\n\troughnessFactor = mix( mix( roughnessFactor, .28, wetAt ), .95, snowAt );').replace('//bumped', '\n\tnormal = normalize( normal + ( viewMatrix * vec4( slN, 0.0 ) ).xyz );\n\tnormal = normalize( mix( normal, nonPerturbedNormal, clamp( snowAt * .75 + wetAt * .6, 0.0, 1.0 ) ) );'); };
      return material; }; };

  let mesh = null;
  const build = () => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UVa, 2)); geo.setAttribute('uvL', new THREE.Float32BufferAttribute(UVb, 2)); geo.setAttribute('aKind', new THREE.Float32BufferAttribute(KD, 1)); geo.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(IX), 1));
    for (const a of [P, UVa, UVb, CO, IX, KD]) a.length = 0; mesh = new THREE.Mesh(geo, cellMat); mesh.raycast = () => {}; chipOnly(mesh); mesh.frustumCulled = false; group.add(mesh); return nq; };
  const setDay = on => { U.uNight.value = on ? (snowy() ? .8 : 0) : 1; if (on) U.uWall.value.setRGB(1, 1, 1); else U.uWall.value.setRGB(.2, .215, .29); };
  return { shade(s) { for (const k of Object.keys(shadeU)) shadeU[k] = s[k]; }, face, shopRow, front, look, lookOf, build, setDay, ground, SPEC, get quads() { return nq; } };
}
