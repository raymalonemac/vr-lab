/* =========================================================================
   STYLES — 24 looks for the room. Open the room with ?style=<id> to try
   one; with no style in the address the room keeps its own neumorphic
   look. Each entry is only colours and named kinds; styled-theme.js
   draws them.
   ========================================================================= */
const night = { sky: ['#05060d', '#0c1030', '#1b2350', '#2f3466', '#3c3f6e'], stars: true };

export const STYLES = [
  {
    id: 'noir', name: 'Gallery Noir', blurb: 'Charcoal plaster, black polished concrete, brass, a moonlit lake.',
    font: 'serif', air: '#14151a', exposure: 1.05, fog: [14, 34],
    env: ['#2a2b33', '#1a1b20', '#3a3020', '#121318', '#0b0b0e'],
    cove: ['#ffcf8a', '#ffcf8a'], ceil: '#1b1c21', trim: '#b08d57', skirt: '#2a2b30', trimMetal: 0.8, trimRough: 0.35,
    reveal: { c: '#e0b56a', a: 0.7 },
    floor: { kind: 'concrete', base: ['#2c2d33', '#141519'], a: '#33343a', b: '#0d0e10', rough: 0.22, env: 1.3, pool: '#ffd59a', poolA: 0.12, edge: 0.4, grain: 5, joint: 2.2, jointH: 2.2 },
    wall: { kind: 'plaster', base: ['#2a2b31', '#1e1f24'], shade: '#121316', a: '#3a3b42', b: '#15161a', amt: 0.18, slot: 'frame', slotLine: '#b08d57', wash: ['#ffcf8a'], washA: 0.28, coveA: 0.2, spill: '#7d8fd6', rough: 0.95 },
    skylight: { stops: ['#202a55', '#111735', '#070914'], stars: true },
    land: { seed: 11, sky: night.sky, stars: true, sun: '#f4f1e6', disc: '#fbf8ee', sunR: 34, sunY: 0.32, sunX: 0.62, glow: 0.12, ridges: ['#252a4d', '#1c2040', '#141731', '#0c0e20'], lake: ['#2b3160', '#151a3a', '#07091a'], glint: '#f4f1e6', trees: '#06070f' },
    halo: { rings: ['#e0b56a', '#c99a52', '#f3d9a4'], body: '#b08d57', metal: 0.9, rough: 0.25, emit: 0.25 },
    plaque: { bg: '#1c1d22', ink: '#e9dcc2', sub: '#a59a86', edge: 'line', line: '#b08d57', upper: true, center: true, weight: 500 },
    glass: { sheen: 0.08, vignette: 0.35 },
    light: { sky: '#3a3d55', ground: '#0d0e12', hemi: 0.35, keyCol: '#ffd9a8', key: 0.7, fillCol: '#7d8fd6', fill: 0.2 }
  },
  {
    id: 'bauhaus', name: 'Bauhaus', blurb: 'White walls, primary blocks behind every window, grey lino, black steel.',
    font: 'geo', air: '#efece4', exposure: 0.95,
    env: ['#ffffff', '#f2efe7', '#e9e5da', '#cfcabe', '#a9a497'],
    cove: ['#ffffff', '#ffffff'], ceil: '#f6f4ee', trim: '#1b1b1b', skirt: '#1b1b1b', trimRough: 0.5,
    reveal: { c: '#d7262e', a: 1 },
    floor: { kind: 'tiles', base: ['#9fa1a2', '#86888a'], a: '#9a9c9d', b: '#5d5f61', size: 0.6, grout: 0.006, rough: 0.55, env: 0.5, inlay: ['#1b1b1b'], inlayW: 0.08, edge: 0.15 },
    wall: { kind: 'plaster', base: ['#f5f2ea', '#eeeae0'], shade: '#cfcabf', a: '#f7f4ec', b: '#e2ddd1', amt: 0.06, slot: 'blocks', slotCols: ['#d7262e', '#f2c12e', '#1d4fa3', '#1b1b1b'], coveA: 0 },
    skylight: { stops: ['#ffffff', '#f1f3f6', '#dfe5ee'], clouds: '#ffffff' },
    land: { seed: 5, sky: ['#3d6fc0', '#6f9bd8', '#b9d0ec', '#e9eef2', '#f3f1ea'], sun: '#fff6d6', sunX: 0.3, sunY: 0.3, glow: 0.18, clouds: '#ffffff', cloudFlat: 0.25, ridges: ['#a9b6c9', '#7f8fa8', '#55657f', '#2f3a4a'], lake: ['#9fb9db', '#5b80b8', '#284a86'], trees: '#1b2430' },
    halo: { rings: ['#d7262e', '#f2c12e', '#1d4fa3'], body: '#1b1b1b', metal: 0.2, rough: 0.5, emit: 0.05 },
    plaque: { bg: '#f5f2ea', ink: '#1b1b1b', sub: '#4a4a4a', edge: 'none', upper: true, weight: 700 },
    glass: { sheen: 0.12, vignette: 0.1 },
    light: { sky: '#ffffff', ground: '#bdb7aa', hemi: 0.5, keyCol: '#fff7e8', key: 0.45, fillCol: '#e4ecf7', fill: 0.15 }
  },
  {
    id: 'brutal', name: 'Brutalist', blurb: 'Board-formed concrete with tie holes, saw-cut floor, raw steel, overcast hills.',
    font: 'grot', air: '#b9bbbd', exposure: 0.95,
    env: ['#e4e5e6', '#c9cbcd', '#b4b6b8', '#8f9193', '#6b6d6f'],
    cove: ['#f1efe9', '#f1efe9'], ceil: '#a9abad', trim: '#5c5f62', skirt: '#4b4e51', trimMetal: 0.5, trimRough: 0.6,
    reveal: { c: '#ff5a1f', a: 0.9 },
    floor: { kind: 'concrete', base: ['#a8aaac', '#8e9092'], a: '#b3b5b7', b: '#6f7173', joint: 2.0, jointH: 2.0, rough: 0.7, env: 0.4, edge: 0.25, grain: 10 },
    wall: { kind: 'concrete', base: ['#b6b8ba', '#a3a5a7'], shade: '#86888a', a: '#c4c6c8', b: '#76787a', ties: true, joint: 1.22, jointH: 0.61, slot: 'none', coveA: 0, grain: 12 },
    skylight: { stops: ['#eef0f2', '#dfe2e5', '#c7cbcf'], clouds: '#ffffff' },
    land: { seed: 21, sky: ['#9ea5ad', '#b8bec4', '#cdd1d4', '#dadcdd', '#e1e1df'], clouds: '#eef0f1', cloudFlat: 0.3, ridges: ['#a3a9ad', '#8a9195', '#6b7377', '#4a5256'], lake: ['#c4c9cc', '#959ca1', '#5c6569'], trees: '#2f3639' },
    halo: { rings: ['#ff5a1f', '#8a8d90', '#d6d8da'], body: '#7a7d80', metal: 0.7, rough: 0.45, emit: 0.1 },
    plaque: { bg: '#d2d4d6', ink: '#1f2224', sub: '#55595c', edge: 'none', upper: true, weight: 800 },
    glass: { sheen: 0.1, vignette: 0.25 },
    light: { sky: '#eceeef', ground: '#7d8082', hemi: 0.5, keyCol: '#ffffff', key: 0.3, fillCol: '#dfe4e8', fill: 0.15 }
  },
  {
    id: 'japandi', name: 'Japandi', blurb: 'Pale oak slats, wide oak boards, washi skylight, misty mountains, walnut frames.',
    font: 'sans', air: '#e8e2d8', exposure: 0.95,
    env: ['#fbf8f2', '#efe8dc', '#e2d8c8', '#c9bba6', '#9b8a74'],
    cove: ['#fff3dc', '#fff3dc'], ceil: '#efe8dc', trim: '#4a3527', skirt: '#4a3527',
    reveal: { c: '#4a3527', a: 0.6 },
    floor: { kind: 'planks', base: ['#d8c3a1', '#c8b08b'], a: '#d4bd98', b: '#8f7656', size: 0.24, len: 2.4, rough: 0.55, env: 0.45, edge: 0.12 },
    wall: { kind: 'slats', base: ['#e9dcc6', '#dccbb0'], a: '#dfcdb0', b: '#6e5841', size: 0.07, gap: 0.01, jit: 18, slot: 'flat', slotFill: '#f4efe6', coveA: 0.15 },
    skylight: { stops: ['#fffdf8', '#f6efe3', '#e9dfcf'], lattice: 'rgba(74,53,39,0.55)' },
    land: { seed: 31, sky: ['#c9ccc4', '#dcdcd2', '#e8e5da', '#efebe1', '#f2eee5'], clouds: '#f7f4ee', cloudFlat: 0.2, amp: 0.2, ridges: ['#cfd0c6', '#aeb2a7', '#8a9185', '#5b6658'], lake: ['#e3e1d6', '#b9bcb0', '#8a9184'], trees: '#3e4a3c' },
    halo: { rings: ['#4a3527', '#c8a77a', '#8f7656'], body: '#efe4d2', metal: 0.1, rough: 0.6, emit: 0.05 },
    plaque: { bg: '#f4efe6', ink: '#3b2c21', sub: '#7d6a58', edge: 'none', weight: 500 },
    glass: { sheen: 0.1, vignette: 0.12, tint: 'rgba(255,246,230,0.06)' },
    light: { sky: '#fff8ec', ground: '#b9a88f', hemi: 0.5, keyCol: '#ffe9c8', key: 0.45, fillCol: '#eef0e6', fill: 0.12 }
  },
  {
    id: 'memphis', name: 'Memphis', blurb: 'Squiggles and confetti on pastel walls, black-and-white checker, loud frames.',
    font: 'geo', air: '#f5e6ec', exposure: 0.95,
    env: ['#fff6fa', '#f8e3ec', '#e5f1f6', '#d6d3f0', '#b9b2d8'],
    cove: ['#ffe36e', '#7fd6d0'], ceil: '#fff4c9', trim: '#ff5e7e', skirt: '#1b1b1b',
    reveal: { c: '#1b1b1b', a: 1 },
    floor: { kind: 'checker', diag: true, base: ['#f4f4f4', '#e6e6e6'], a: '#f2f2f2', b: '#1d1d1d', size: 0.5, rough: 0.35, env: 0.6, edge: 0.1, inlay: ['#ff5e7e'], inlayW: 0.12 },
    wall: { kind: 'memphis', base: ['#ffe3ec', '#fbd6e3'], a: '#ffe3ec', b: '#1b1b1b', cols: ['#1b1b1b', '#2fb7b0', '#ffcc33', '#7a5cff', '#ff5e7e'], slot: 'flat', slotFill: '#7fd6d0', coveA: 0 },
    skylight: { stops: ['#fffbe6', '#ffe9a8', '#ffd66b'] },
    land: { seed: 41, sky: ['#7a5cff', '#a98bff', '#ffb3c9', '#ffd6a5', '#fff0b3'], sun: '#ffcc33', disc: '#ff8a3d', sunR: 60, sunX: 0.5, sunY: 0.04, glow: 0.2, ridges: ['#c6a8ff', '#ff8fb1', '#2fb7b0', '#1b1b1b'], lake: ['#ffd1e1', '#9fe3df', '#2fb7b0'], glint: '#ffffff' },
    halo: { rings: ['#ff5e7e', '#2fb7b0', '#ffcc33'], body: '#1b1b1b', metal: 0.1, rough: 0.4, emit: 0.2 },
    plaque: { bg: '#ffcc33', ink: '#1b1b1b', sub: '#1b1b1b', edge: 'line', line: '#1b1b1b', upper: true, weight: 800 },
    glass: { sheen: 0.1, vignette: 0.05 },
    light: { sky: '#fff3f8', ground: '#c7b8d8', hemi: 0.55, keyCol: '#fff1d9', key: 0.35, fillCol: '#d8f3f1', fill: 0.15 }
  },
  {
    id: 'deco', name: 'Art Deco', blurb: 'Bottle-green fluted walls with gilded arches, marble checker, brass and a gold sun.',
    font: 'serif', air: '#0f2420', exposure: 1.0, fog: [15, 36],
    env: ['#2a4a42', '#173129', '#5a4520', '#122620', '#0a1512'],
    cove: ['#ffd98a', '#ffd98a'], ceil: '#173129', trim: '#c9a24e', skirt: '#0c1d19', trimMetal: 0.9, trimRough: 0.28,
    reveal: { c: '#e7c26a', a: 0.85 },
    floor: { kind: 'checker', diag: true, base: ['#e9e4d8', '#d8d1c1'], a: '#ece6d8', b: '#111111', size: 0.62, rough: 0.18, env: 1.1, edge: 0.3, inlay: ['#c9a24e', '#c9a24e'], inlayW: 0.06 },
    wall: { kind: 'deco', base: ['#1c3d35', '#163029'], shade: '#0d1d19', a: '#1c3d35', b: '#c9a24e', size: 0.16, slot: 'arch', slotFill: '#122b25', slotLine: '#c9a24e', wash: ['#ffd98a'], washA: 0.22, coveA: 0.25, spill: '#ffcf8a' },
    skylight: { stops: ['#f6e7c2', '#d9b874', '#8a6a2c'], lattice: 'rgba(40,30,10,0.6)' },
    land: { seed: 51, sky: ['#0e2a36', '#1e4a5a', '#c78a4a', '#f2c46b', '#ffe2a0'], sun: '#ffd27a', disc: '#fff1c4', sunR: 44, sunX: 0.5, sunY: 0.02, glow: 0.35, ridges: ['#476a6a', '#2e4f52', '#1b3538', '#0c1d20'], lake: ['#e2b46a', '#4a6a66', '#0c1d20'], glint: '#ffe2a0', trees: '#081416' },
    halo: { rings: ['#e7c26a', '#c9a24e', '#f6e1a6'], body: '#c9a24e', metal: 1.0, rough: 0.2, emit: 0.15 },
    plaque: { bg: '#0f2420', ink: '#e7c26a', sub: '#bfa66d', edge: 'double', line: '#c9a24e', upper: true, center: true, weight: 500 },
    glass: { sheen: 0.12, vignette: 0.3 },
    light: { sky: '#3c6a5e', ground: '#0d1a17', hemi: 0.4, keyCol: '#ffd9a0', key: 0.7, fillCol: '#6fb0a0', fill: 0.18 }
  },
  {
    id: 'terracotta', name: 'Mediterranean', blurb: 'Ochre limewash, terracotta hex tiles, whitewashed frames, a bright blue sea.',
    font: 'slab', air: '#efe1c9', exposure: 0.98,
    env: ['#ffffff', '#cfe6f5', '#f2e2c4', '#d9b98c', '#a8754b'],
    cove: ['#fff3da', '#fff3da'], ceil: '#f6efe2', trim: '#f7f3ea', skirt: '#a84f2c',
    reveal: { c: '#1f6fa8', a: 0.9 },
    floor: { kind: 'hex', base: ['#c4663f', '#a8522f'], a: '#c8693f', b: '#e8d8bd', cols: ['#c8693f', '#b65a35', '#d47a4c'], size: 0.3, rough: 0.75, env: 0.35, edge: 0.15 },
    wall: { kind: 'plaster', base: ['#f1d9a8', '#e6c58c'], shade: '#c9a46a', a: '#f7e2b8', b: '#d8b277', amt: 0.22, slot: 'arch', slotFill: '#f7f3ea', slotLine: '#e0d4bd', coveA: 0, spill: '#fff1cc' },
    skylight: { stops: ['#ffffff', '#cfe8fa', '#8ec5ee'], clouds: '#ffffff' },
    land: { seed: 61, sky: ['#2f7fc4', '#5aa2dc', '#9fcbec', '#d6ecf8', '#eef7fb'], sun: '#fffbe8', sunX: 0.75, sunY: 0.45, glow: 0.2, clouds: '#ffffff', cloudFlat: 0.3, amp: 0.06, ridges: ['#b5c7cf', '#9db08f', '#7f9568', '#5b7044'], lake: ['#4fa3d8', '#1f6fa8', '#0f4a7a'], glint: '#ffffff', trees: '#47603a', treeKind: 'round' },
    halo: { rings: ['#1f6fa8', '#c8693f', '#f1d9a8'], body: '#f7f3ea', metal: 0.1, rough: 0.6, emit: 0.05 },
    plaque: { bg: '#1f6fa8', ink: '#ffffff', sub: '#d6ecf8', edge: 'line', line: '#ffffff', weight: 600 },
    glass: { sheen: 0.15, vignette: 0.12 },
    light: { sky: '#fff8ea', ground: '#b9804f', hemi: 0.55, keyCol: '#fff2d6', key: 0.55, fillCol: '#cfe6f5', fill: 0.15 }
  },
  {
    id: 'loft', name: 'Industrial Loft', blurb: 'Old red brick, dark troweled floor, black steel frames, rain-grey hills.',
    font: 'grot', air: '#2a2624', exposure: 1.0,
    env: ['#cfd3d6', '#8a8580', '#5a4a40', '#2b2725', '#1a1817'],
    cove: ['#ffe0b0', '#ffe0b0'], ceil: '#2f2b29', trim: '#1c1d1f', skirt: '#1c1d1f', trimMetal: 0.7, trimRough: 0.5,
    reveal: { c: '#ffb347', a: 0.6 },
    floor: { kind: 'concrete', base: ['#4a4644', '#2f2c2a'], a: '#55514e', b: '#1e1c1b', joint: 3.0, jointH: 3.0, rough: 0.35, env: 0.8, edge: 0.35, pool: '#ffe9c4', poolA: 0.12 },
    wall: { kind: 'brick', base: ['#8a4a36', '#6e3a2c'], shade: '#3a221b', a: '#9a523a', c: '#7c3f2d', b: '#bfb2a2', jit: 46, slot: 'none', wash: ['#ffd29a'], washA: 0.3, coveA: 0.1 },
    skylight: { stops: ['#e6e9ec', '#c9ced2', '#9aa1a7'], lattice: 'rgba(20,20,22,0.9)' },
    land: { seed: 81, sky: ['#6f7a84', '#8b959d', '#a8afb4', '#bfc3c5', '#c9cbcb'], clouds: '#d7dadb', cloudFlat: 0.35, ridges: ['#7a848b', '#606a71', '#454e55', '#2c3338'], lake: ['#9aa3a9', '#6a747b', '#3a4248'], trees: '#1f2629' },
    halo: { rings: ['#ffb347', '#3a3b3e', '#8a8d90'], body: '#1c1d1f', metal: 0.8, rough: 0.4, emit: 0.2 },
    plaque: { bg: '#1c1d1f', ink: '#f2ede6', sub: '#a7a19a', edge: 'none', upper: true, weight: 700 },
    glass: { sheen: 0.08, vignette: 0.3 },
    light: { sky: '#d0d4d8', ground: '#3a302b', hemi: 0.45, keyCol: '#ffe2bc', key: 0.6, fillCol: '#a9b7c4', fill: 0.18 }
  },
  {
    id: 'zellige', name: 'Zellige', blurb: 'Hand-glazed emerald tiles, star-pattern cement floor, brass, dunes at dusk.',
    font: 'serif', air: '#e9dcc6', exposure: 0.98,
    env: ['#fff3df', '#f0dcbc', '#2e7d6e', '#c2955f', '#7a5232'],
    cove: ['#ffe6b8', '#ffe6b8'], ceil: '#f3e6cf', trim: '#b8893f', skirt: '#1f5e52', trimMetal: 0.85, trimRough: 0.3,
    reveal: { c: '#b8893f', a: 0.8 },
    floor: { kind: 'hex', base: ['#e9dcc6', '#d8c6a8'], a: '#efe3cd', b: '#7a5232', cols: ['#efe3cd', '#2e7d6e', '#efe3cd', '#c26a3b'], size: 0.26, rough: 0.6, env: 0.4, edge: 0.15 },
    wall: { kind: 'zellige', base: ['#2e7d6e', '#24685b'], shade: '#1a4d43', a: '#2e8a78', c: '#1f6b5c', b: '#e9dcc6', size: 0.11, grout: 0.004, jit: 30, slot: 'arch', slotFill: '#f3e6cf', slotLine: '#b8893f', coveA: 0, rough: 0.35, env: 0.9 },
    skylight: { stops: ['#fff6e6', '#ffe3b0', '#f2c27a'], lattice: 'rgba(122,82,50,0.6)' },
    land: { seed: 91, sky: ['#3a3a7a', '#8a5a8a', '#e08a6a', '#f6c07a', '#ffe0a8'], sun: '#ffd08a', disc: '#fff0c8', sunR: 38, sunX: 0.4, sunY: 0.02, glow: 0.3, amp: 0.09, ridges: ['#d99a6a', '#c27a4a', '#a35e36', '#874828'], ground: '#9a5a32' },
    halo: { rings: ['#b8893f', '#2e7d6e', '#c26a3b'], body: '#b8893f', metal: 0.9, rough: 0.25, emit: 0.1 },
    plaque: { bg: '#f3e6cf', ink: '#1f5e52', sub: '#7a5232', edge: 'double', line: '#b8893f', center: true, weight: 600 },
    glass: { sheen: 0.12, vignette: 0.15 },
    light: { sky: '#fff1d8', ground: '#5a3e28', hemi: 0.5, keyCol: '#ffd9a6', key: 0.55, fillCol: '#a6d9cc', fill: 0.15 }
  },
  {
    id: 'swiss', name: 'Swiss Grid', blurb: 'Paper-white walls on a hairline grid, one red rule, large grey tiles, black type.',
    font: 'grot', air: '#f4f4f2', exposure: 0.95,
    env: ['#ffffff', '#f7f7f5', '#efefed', '#d7d7d4', '#b5b5b2'],
    cove: ['#ffffff', '#ffffff'], ceil: '#fafaf8', trim: '#111111', skirt: '#111111', trimRough: 0.4,
    reveal: { c: '#e3000f', a: 1 },
    floor: { kind: 'tiles', base: ['#d9d9d6', '#cfcfcc'], a: '#d8d8d5', b: '#111111', size: 1.0, grout: 0.004, jit: 6, rough: 0.4, env: 0.5, edge: 0.08 },
    wall: { kind: 'grid', base: ['#fbfbf9', '#f4f4f2'], shade: '#e2e2df', a: '#fbfbf9', b: '#111111', c: '#111111', size: 0.13, amt: 0.08, slot: 'frame', slotLine: '#111111', coveA: 0 },
    skylight: { stops: ['#ffffff', '#f6f7f8', '#e9ecef'] },
    land: { seed: 101, sky: ['#d9dde0', '#e6e9eb', '#eef0f1', '#f3f4f4', '#f6f6f5'], amp: 0.22, ridges: ['#e2e4e6', '#c9cdd0', '#a6abaf', '#6f7478'], lake: ['#e6e8e9', '#c6cacd', '#9aa0a4'], trees: '#2a2e31' },
    halo: { rings: ['#e3000f', '#111111', '#bdbdbd'], body: '#111111', metal: 0.3, rough: 0.3, emit: 0.1 },
    plaque: { bg: '#ffffff', ink: '#111111', sub: '#e3000f', edge: 'none', weight: 800 },
    glass: { sheen: 0.08, vignette: 0.05 },
    light: { sky: '#ffffff', ground: '#cfcfcc', hemi: 0.6, keyCol: '#ffffff', key: 0.3, fillCol: '#f1f3f5', fill: 0.15 }
  },
  {
    id: 'blueprint', name: 'Blueprint', blurb: 'Cyanotype blue with white drafting grids, chalk frames, a drawn-in night lake.',
    font: 'mono', air: '#123a6b', exposure: 1.0, fog: [16, 38],
    env: ['#5a86c4', '#2c5c9c', '#1e4a85', '#163b6c', '#0e2a50'],
    cove: ['#ffffff', '#ffffff'], ceil: '#174477', trim: '#eaf2ff', skirt: '#eaf2ff',
    reveal: { c: '#ffffff', a: 0.8 },
    floor: { kind: 'grid', base: ['#1c4a85', '#143a6c'], a: '#1c4a85', b: '#ffffff', c: '#ffffff', size: 0.25, amt: 0.18, rough: 0.6, env: 0.4, edge: 0.3, inlay: ['#ffffff', 'rgba(255,255,255,0.5)'], inlayW: 0.02 },
    wall: { kind: 'grid', base: ['#1f5195', '#184480'], shade: '#103461', a: '#1f5195', b: '#ffffff', c: '#ffffff', size: 0.1, amt: 0.14, slot: 'frame', slotLine: '#eaf2ff', coveA: 0.15 },
    skylight: { stops: ['#3a6fb8', '#21508f', '#123a6b'], stars: true, lattice: 'rgba(255,255,255,0.35)' },
    land: { seed: 111, sky: ['#0b2347', '#123a6b', '#1e4f8a', '#2c63a3', '#3a73b4'], stars: true, sun: '#ffffff', disc: '#f2f6ff', sunR: 24, sunY: 0.3, sunX: 0.35, glow: 0.08, ridges: ['#2a5c9a', '#1f4c85', '#163c6c', '#0e2c52'], lake: ['#2c63a3', '#1a4a85', '#0e2c52'], glint: '#ffffff', trees: '#0a2242' },
    halo: { rings: ['#ffffff', '#9cc3ff', '#ffffff'], body: '#eaf2ff', metal: 0.2, rough: 0.5, emit: 0.4 },
    plaque: { bg: '#174477', ink: '#ffffff', sub: '#a8c6ef', edge: 'line', line: '#ffffff', upper: true, weight: 600 },
    glass: { sheen: 0.06, vignette: 0.2, tint: 'rgba(30,80,150,0.12)' },
    light: { sky: '#7aa6e0', ground: '#0e2a50', hemi: 0.55, keyCol: '#e6f0ff', key: 0.4, fillCol: '#8fb6ec', fill: 0.2 }
  },
  {
    id: 'library', name: 'Old Library', blurb: 'Walnut wainscot under oxblood walls, oak chevron floor, brass, autumn forest.',
    font: 'serif', air: '#2b1a16', exposure: 1.0,
    env: ['#f0d9b0', '#8a4a32', '#5a2a20', '#3a221a', '#1c120e'],
    cove: ['#ffd9a0', '#ffd9a0'], ceil: '#3a2420', trim: '#b08a4a', skirt: '#3b261a', trimMetal: 0.85, trimRough: 0.3,
    reveal: { c: '#b08a4a', a: 0.5 },
    floor: { kind: 'chevron', base: ['#8a5a32', '#6e4526'], a: '#94643a', c: '#7c5130', b: '#3b261a', size: 0.12, rough: 0.35, env: 0.7, edge: 0.35, pool: '#ffd9a0', poolA: 0.15 },
    wall: { kind: 'plaster', base: ['#6b1f1f', '#561818'], shade: '#2e0e0e', a: '#7a2424', b: '#4a1414', amt: 0.15, slot: 'frame', slotLine: '#b08a4a', wash: ['#ffcf8a'], washA: 0.25, coveA: 0.18,
            dado: { h: 1.0, kind: 'slats', a: '#4a2e1c', b: '#24160d', size: 0.42, gap: 0.01, jit: 18, rail: '#2e1c10' } },
    skylight: { stops: ['#f8e6c4', '#e0bf86', '#a67a42'], lattice: 'rgba(40,24,12,0.8)' },
    land: { seed: 121, sky: ['#5a7a9a', '#9ab0c0', '#e6c89a', '#f2b070', '#f6c88a'], sun: '#ffd08a', sunX: 0.3, sunY: 0.05, glow: 0.25, ridges: ['#b08a6a', '#c0662a', '#a24a1c', '#5a3018'], lake: ['#e6b880', '#7a5a4a', '#3a2a22'], trees: '#8a3a12', treeKind: 'round' },
    halo: { rings: ['#b08a4a', '#d8b878', '#7a2424'], body: '#b08a4a', metal: 1.0, rough: 0.25, emit: 0.1 },
    plaque: { bg: '#24160d', ink: '#e8cf9a', sub: '#b39a72', edge: 'double', line: '#b08a4a', center: true, weight: 500 },
    glass: { sheen: 0.1, vignette: 0.35, tint: 'rgba(255,220,160,0.05)' },
    light: { sky: '#f0d0a0', ground: '#2b1a12', hemi: 0.45, keyCol: '#ffd29a', key: 0.7, fillCol: '#c08a6a', fill: 0.15 }
  },
  {
    id: 'seventies', name: '70s Lounge', blurb: 'Brown, orange and mustard stripes, a round shag rug, teak frames, a big orange sun.',
    font: 'geo', air: '#3a2418', exposure: 1.0,
    env: ['#ffd27a', '#e98a3a', '#8a4a22', '#4a2a18', '#2a160e'],
    cove: ['#ffcf7a', '#ffcf7a'], ceil: '#e9d6b6', trim: '#7a4a24', skirt: '#4a2a18',
    reveal: { c: '#ff9a3a', a: 0.6 },
    floor: { kind: 'rug', base: ['#5a3a22', '#4a2e1a'], a: '#5a3a22', cols: ['#e9862f', '#c9531e', '#e9b43a', '#7a3a1a'], size: 0.42, rugR: 4.2, rough: 0.95, env: 0.1, edge: 0.3, grain: 22 },
    wall: { kind: 'stripes', base: ['#e9d6b6', '#d9c29a'], a: '#e9d6b6', cols: ['#5a3220', '#c9531e', '#e9862f', '#e9b43a', '#e9d6b6', '#e9d6b6', '#e9d6b6', '#e9d6b6'], size: 0.13, slot: 'none', coveA: 0, grain: 8 },
    skylight: { stops: ['#fff0c8', '#ffd27a', '#e98a3a'] },
    land: { seed: 131, sky: ['#5a2a4a', '#c9531e', '#e9862f', '#f6b04a', '#ffd27a'], sun: '#ffb03a', disc: '#ffe9a0', sunR: 80, sunX: 0.5, sunY: 0.03, glow: 0.3, ridges: ['#c9531e', '#9a3a1a', '#6a2814', '#3a160c'], lake: ['#ffb03a', '#c9531e', '#3a160c'], glint: '#ffe9a0' },
    halo: { rings: ['#e9862f', '#c9531e', '#e9b43a'], body: '#7a4a24', metal: 0.6, rough: 0.35, emit: 0.2 },
    plaque: { bg: '#5a3220', ink: '#ffd27a', sub: '#e9b47a', edge: 'none', weight: 700 },
    glass: { sheen: 0.12, vignette: 0.25, tint: 'rgba(255,180,80,0.07)' },
    light: { sky: '#ffd9a0', ground: '#3a2014', hemi: 0.5, keyCol: '#ffc880', key: 0.6, fillCol: '#e98a3a', fill: 0.15 }
  },
  {
    id: 'greenhouse', name: 'Greenhouse', blurb: 'Sage limewash, limestone slabs, deep green frames, a glass roof onto summer.',
    font: 'serif', air: '#dfe6d8', exposure: 0.96,
    env: ['#ffffff', '#e8f2df', '#cfe0c0', '#a9bb94', '#6f8458'],
    cove: ['#ffffff', '#ffffff'], ceil: '#eef1e8', trim: '#2f4a32', skirt: '#2f4a32', trimRough: 0.5,
    reveal: { c: '#2f4a32', a: 0.5 },
    floor: { kind: 'slabs', base: ['#d9d3c4', '#c8c0ae'], a: '#d6cfbf', b: '#a69e8c', size: 0.6, grout: 0.006, rough: 0.7, env: 0.35, edge: 0.12 },
    wall: { kind: 'plaster', base: ['#c9d4bd', '#b8c6aa'], shade: '#9aab8a', a: '#d4dec9', b: '#a8b897', amt: 0.18, slot: 'frame', slotLine: '#2f4a32', coveA: 0 },
    skylight: { stops: ['#ffffff', '#e3f1fa', '#a9d4ef'], clouds: '#ffffff', lattice: 'rgba(47,74,50,0.85)' },
    land: { seed: 141, sky: ['#5aa0d8', '#8ec0e8', '#c4e0f2', '#e6f2f8', '#f2f8f4'], sun: '#fffbe6', sunX: 0.7, sunY: 0.4, glow: 0.2, clouds: '#ffffff', cloudFlat: 0.3, amp: 0.1, ridges: ['#a9c4a0', '#7fa86a', '#5a8a48', '#3a6a2e'], ground: '#4a7a36', trees: '#2a5222', treeKind: 'round' },
    halo: { rings: ['#2f4a32', '#7fa86a', '#e0c070'], body: '#2f4a32', metal: 0.3, rough: 0.4, emit: 0.05 },
    plaque: { bg: '#2f4a32', ink: '#f2efe2', sub: '#bccab0', edge: 'none', center: true, weight: 500 },
    glass: { sheen: 0.14, vignette: 0.1 },
    light: { sky: '#ffffff', ground: '#9aa98a', hemi: 0.6, keyCol: '#fff6dc', key: 0.45, fillCol: '#dff0e6', fill: 0.15 }
  },
  {
    id: 'observatory', name: 'Observatory', blurb: 'Midnight navy, a brass ring floor, a star-filled roof and the Milky Way outside.',
    font: 'serif', air: '#0a0f24', exposure: 1.05, fog: [16, 40],
    env: ['#1c2a5a', '#101a40', '#0a1030', '#070b22', '#04060f'],
    cove: ['#9fb4ff', '#9fb4ff'], ceil: '#0c1330', trim: '#c2a05a', skirt: '#0a0f24', trimMetal: 0.9, trimRough: 0.3,
    reveal: { c: '#c2a05a', a: 0.6 },
    floor: { kind: 'rings', base: ['#141c40', '#0c1330'], a: '#141c40', b: '#0f1636', cols: ['#141c40', '#0f1636', '#141c40', '#c2a05a'], size: 0.32, rough: 0.25, env: 1.2, edge: 0.4, pool: '#9fb4ff', poolA: 0.1 },
    wall: { kind: 'plaster', base: ['#141c40', '#0f1636'], shade: '#070b1e', a: '#1a2350', b: '#0a1030', amt: 0.15, slot: 'arch', slotFill: '#0c1330', slotLine: '#c2a05a', wash: ['#6f86e0'], washA: 0.2, coveA: 0.15 },
    skylight: { stops: ['#1c2a5a', '#0e1638', '#05081a'], stars: true },
    land: { seed: 151, sky: ['#03040c', '#070b22', '#141c4a', '#2a2a5a', '#3a2a4a'], stars: true, clouds: '#6a6aa8', cloudFlat: 0.08, ridges: ['#141838', '#0e122c', '#090c20', '#05070f'], ground: '#05070f', trees: '#020308' },
    halo: { rings: ['#c2a05a', '#9fb4ff', '#e6d3a0'], body: '#c2a05a', metal: 1.0, rough: 0.2, emit: 0.3 },
    plaque: { bg: '#0c1330', ink: '#e6d3a0', sub: '#8a96c4', edge: 'line', line: '#c2a05a', upper: true, center: true, weight: 500 },
    glass: { sheen: 0.06, vignette: 0.35 },
    light: { sky: '#3a4a8a', ground: '#05070f', hemi: 0.4, keyCol: '#b8c6ff', key: 0.45, fillCol: '#c2a05a', fill: 0.15 }
  },
  {
    id: 'adobe', name: 'Desert Adobe', blurb: 'Rose-sand earth plaster, sandstone flags, bleached timber, red mesas at noon.',
    font: 'slab', air: '#ecd5bf', exposure: 0.98,
    env: ['#ffffff', '#cfe3f2', '#ecd0b0', '#c9926a', '#8a5a3a'],
    cove: ['#fff1de', '#fff1de'], ceil: '#e9d2b8', trim: '#d9c6a8', skirt: '#a8724a',
    reveal: { c: '#2f7f8a', a: 0.7 },
    floor: { kind: 'slabs', base: ['#d6aa82', '#c4946a'], a: '#d4a77e', b: '#9a6a46', size: 0.7, grout: 0.01, jit: 26, rough: 0.85, env: 0.25, edge: 0.15 },
    wall: { kind: 'plaster', base: ['#e8c3a4', '#dbb08e'], shade: '#b98a66', a: '#f0cfb2', b: '#c99a74', amt: 0.25, slot: 'arch', slotFill: '#f2dcc6', slotLine: '#d9c6a8', coveA: 0, spill: '#fff1d0' },
    skylight: { stops: ['#ffffff', '#d6ebf8', '#9acbee'] },
    land: { seed: 161, sky: ['#2f86c8', '#5aa6dc', '#9ccbec', '#d6ebf6', '#f2e6d6'], sun: '#fffbe8', sunX: 0.2, sunY: 0.5, glow: 0.2, mesas: true, amp: 0.2, ridges: ['#e0a07a', '#c9744a', '#a8522e', '#8a3e22'], ground: '#c98a5a', trees: '#5a6a3a', treeKind: 'round' },
    halo: { rings: ['#2f7f8a', '#c9744a', '#f2dcc6'], body: '#d9c6a8', metal: 0.1, rough: 0.7, emit: 0.05 },
    plaque: { bg: '#a8522e', ink: '#fff1de', sub: '#f2cfa8', edge: 'none', weight: 700 },
    glass: { sheen: 0.14, vignette: 0.12 },
    light: { sky: '#fff6ea', ground: '#b9805a', hemi: 0.55, keyCol: '#fff0d6', key: 0.6, fillCol: '#cfe3f2', fill: 0.15 }
  },
  {
    id: 'riso', name: 'Risograph', blurb: 'Off-white paper, halftone dots in fluorescent pink and blue, misregistered and grainy.',
    font: 'mono', air: '#f3efe6', exposure: 0.95,
    env: ['#ffffff', '#f6f2ea', '#efe9de', '#d9d2c4', '#b8b0a2'],
    cove: ['#ff48b0', '#0078bf'], ceil: '#f6f2ea', trim: '#0078bf', skirt: '#ff48b0',
    reveal: { c: '#ff48b0', a: 1 },
    floor: { kind: 'checker', base: ['#f3efe6', '#e9e3d6'], a: '#f3efe6', b: '#ffb3dc', size: 0.8, rough: 0.8, env: 0.2, edge: 0.08, grain: 26, inlay: ['#0078bf'], inlayW: 0.1 },
    wall: { kind: 'halftone', base: ['#f6f2ea', '#efe9de'], a: '#f6f2ea', cols: ['#ff48b0', '#0078bf'], size: 0.09, slot: 'none', coveA: 0, grain: 24 },
    skylight: { stops: ['#fff6fb', '#ffd6ec', '#b8e0ff'] },
    land: { seed: 171, sky: ['#7ab8e6', '#b8d8f2', '#ffd6ec', '#ffb3dc', '#fff0f8'], sun: '#ff48b0', disc: '#ff48b0', sunR: 70, sunX: 0.55, sunY: 0.05, glow: 0.12, ridges: ['#b8d8f2', '#7ab8e6', '#0078bf', '#004a7a'], lake: ['#ffb3dc', '#7ab8e6', '#0078bf'], glint: '#ffffff' },
    halo: { rings: ['#ff48b0', '#0078bf', '#ffe800'], body: '#f3efe6', metal: 0.0, rough: 0.7, emit: 0.25 },
    plaque: { bg: '#ffe800', ink: '#0078bf', sub: '#ff48b0', edge: 'none', upper: true, weight: 800 },
    glass: { sheen: 0.06, vignette: 0.05, tint: 'rgba(255,72,176,0.05)' },
    light: { sky: '#ffffff', ground: '#d8cfc0', hemi: 0.6, keyCol: '#fff4f9', key: 0.3, fillCol: '#e6f3ff', fill: 0.15 }
  },
  {
    id: 'midcentury', name: 'Mid-Century', blurb: 'Teak wainscot, mustard walls, black-and-white terrazzo, golden California hills.',
    font: 'geo', air: '#efe2c0', exposure: 0.97,
    env: ['#fff8e6', '#f2dca0', '#d9a84a', '#8a5a2a', '#4a2e18'],
    cove: ['#fff1cc', '#fff1cc'], ceil: '#f6efe0', trim: '#5a3a1e', skirt: '#3a2412',
    reveal: { c: '#1f6b6b', a: 0.8 },
    floor: { kind: 'terrazzo', base: ['#ece6d8', '#ded6c4'], a: '#ece6d8', cols: ['#1d1d1d', '#1d1d1d', '#8a8a8a', '#ffffff', '#c98a3a'], chip: 6, rough: 0.35, env: 0.6, edge: 0.12 },
    wall: { kind: 'plaster', base: ['#e2b84a', '#d6a83a'], shade: '#a8802a', a: '#ebc65e', b: '#c99a30', amt: 0.1, slot: 'none', coveA: 0,
            dado: { h: 1.1, kind: 'slats', a: '#8a5a2e', b: '#3a2412', size: 0.09, gap: 0.008, jit: 22, rail: '#3a2412' } },
    skylight: { stops: ['#fffaf0', '#fff0c8', '#f2d48a'] },
    land: { seed: 181, sky: ['#5a9ac8', '#8cbadc', '#c6dcea', '#f2e6c8', '#f6e8c0'], sun: '#fff6d6', sunX: 0.25, sunY: 0.25, glow: 0.2, amp: 0.12, ridges: ['#d9c08a', '#d0a85a', '#b88a3a', '#8a6a2a'], ground: '#b88a3a', trees: '#3a5a2e', treeKind: 'round' },
    halo: { rings: ['#1f6b6b', '#e2b84a', '#c9531e'], body: '#5a3a1e', metal: 0.4, rough: 0.4, emit: 0.1 },
    plaque: { bg: '#1f6b6b', ink: '#fff1cc', sub: '#cfe6d8', edge: 'none', weight: 600 },
    glass: { sheen: 0.12, vignette: 0.15 },
    light: { sky: '#fff6dc', ground: '#8a6a3a', hemi: 0.55, keyCol: '#ffeac0', key: 0.5, fillCol: '#cfe6e6', fill: 0.15 }
  },
  {
    id: 'tropical', name: 'Tropical Modern', blurb: 'White breeze-block walls, green-and-white tiles, palms and a turquoise bay.',
    font: 'sans', air: '#e8f2ee', exposure: 0.97,
    env: ['#ffffff', '#e2f4f0', '#cfe8dc', '#8ac0a0', '#3a7a5a'],
    cove: ['#ffffff', '#ffffff'], ceil: '#f6f8f6', trim: '#ffffff', skirt: '#1f6a4a',
    reveal: { c: '#1f6a4a', a: 0.8 },
    floor: { kind: 'checker', base: ['#eef4f0', '#dfe9e3'], a: '#f2f6f3', b: '#2f8a64', size: 0.3, jit: 10, rough: 0.3, env: 0.6, edge: 0.1 },
    wall: { kind: 'breeze', base: ['#f6f8f6', '#eef2ef'], a: '#f7f9f7', b: '#d8e2dc', c: '#bfd6cc', size: 0.4, slot: 'flat', slotFill: '#f2f6f3', coveA: 0 },
    skylight: { stops: ['#ffffff', '#e6f6ff', '#a8dcf6'], clouds: '#ffffff' },
    land: { seed: 191, sky: ['#2a9ad6', '#5ab8e6', '#9ad6f2', '#d6f0fa', '#f0fafc'], sun: '#fffbe6', sunX: 0.7, sunY: 0.5, glow: 0.2, clouds: '#ffffff', cloudFlat: 0.35, amp: 0.08, ridges: ['#9ac8b0', '#5aa07a', '#2f7a54', '#1f5a3a'], lake: ['#5ad6d0', '#1fb0b8', '#0a7a96'], glint: '#ffffff', trees: '#1f4a2e', treeKind: 'palm' },
    halo: { rings: ['#1f6a4a', '#1fb0b8', '#f2c14a'], body: '#ffffff', metal: 0.1, rough: 0.4, emit: 0.05 },
    plaque: { bg: '#1f6a4a', ink: '#ffffff', sub: '#bfe3d0', edge: 'none', weight: 600 },
    glass: { sheen: 0.14, vignette: 0.1 },
    light: { sky: '#ffffff', ground: '#7ab89a', hemi: 0.6, keyCol: '#fff8e6', key: 0.5, fillCol: '#d6f0fa', fill: 0.15 }
  },
  {
    id: 'chapel', name: 'Stone Chapel', blurb: 'Coursed limestone, worn flagstones, oak frames, a misty valley and pale light.',
    font: 'serif', air: '#d9d4c8', exposure: 0.97,
    env: ['#f6f4ee', '#e3ded2', '#cfc8b8', '#a69e8c', '#6a6252'],
    cove: ['#fff6e2', '#fff6e2'], ceil: '#d9d2c2', trim: '#6a4a2a', skirt: '#6a4a2a',
    reveal: { c: '#6a4a2a', a: 0.4 },
    floor: { kind: 'slabs', base: ['#b8b0a0', '#a39a88'], a: '#b6ae9c', b: '#7a7262', size: 0.55, grout: 0.012, jit: 26, rough: 0.8, env: 0.3, edge: 0.2 },
    wall: { kind: 'ashlar', base: ['#d9d2c0', '#cfc6b2'], shade: '#a69e8a', a: '#d8d0bc', b: '#a69e8a', size: 0.34, grout: 0.01, jit: 22, slot: 'arch', slotFill: '#c9c0aa', slotLine: '#8a826e', coveA: 0, spill: '#fff6e2' },
    skylight: { stops: ['#ffffff', '#eef0ee', '#d6dad6'], clouds: '#ffffff', lattice: 'rgba(60,50,40,0.55)' },
    land: { seed: 201, sky: ['#b8c0c2', '#ccd2d2', '#dde0dc', '#e8e8e2', '#eeece4'], clouds: '#f6f6f2', cloudFlat: 0.25, amp: 0.2, ridges: ['#cfd3cc', '#aab3a6', '#7f8c7a', '#55634e'], lake: ['#d8dcd6', '#aab3aa', '#7f8c80'], trees: '#3a4a34' },
    halo: { rings: ['#6a4a2a', '#c9b48a', '#8a826e'], body: '#c9b48a', metal: 0.5, rough: 0.5, emit: 0.05 },
    plaque: { bg: '#d8d0bc', ink: '#3a2a1a', sub: '#6a5a46', edge: 'double', line: '#6a4a2a', center: true, upper: true, weight: 500 },
    glass: { sheen: 0.1, vignette: 0.2 },
    light: { sky: '#fbf8f0', ground: '#8a826e', hemi: 0.55, keyCol: '#fff4dc', key: 0.45, fillCol: '#e2e6e2', fill: 0.15 }
  },
  {
    id: 'marble', name: 'Marble Lobby', blurb: 'Veined white marble walls and floor, brass frames, a pink-gold sea at sunset.',
    font: 'serif', air: '#efe8e2', exposure: 0.98,
    env: ['#ffffff', '#f6eee8', '#f0d6c8', '#c9b8a8', '#8a7a6a'],
    cove: ['#fff0dc', '#fff0dc'], ceil: '#f6f2ee', trim: '#c9a25a', skirt: '#c9a25a', trimMetal: 0.95, trimRough: 0.25,
    reveal: { c: '#c9a25a', a: 0.6 },
    floor: { kind: 'marble', base: ['#f2eeea', '#e6e0da'], a: '#f4f0ec', b: '#8a8580', c: '#ece4dc', amt: 0.35, rough: 0.12, env: 1.2, edge: 0.15, inlay: ['#c9a25a', '#c9a25a'], inlayW: 0.04 },
    wall: { kind: 'marble', base: ['#f4f0ec', '#ebe5df'], shade: '#d2cac2', a: '#f6f2ee', b: '#9a948e', c: '#ede6df', amt: 0.4, slot: 'frame', slotLine: '#c9a25a', coveA: 0.1, rough: 0.3, env: 0.8 },
    skylight: { stops: ['#ffffff', '#fbefe8', '#f2d6c8'] },
    land: { seed: 211, sky: ['#6a7ab8', '#b89ac8', '#f2b8b0', '#f8d0a0', '#fde6c0'], sun: '#ffe0a8', disc: '#fff4dc', sunR: 40, sunX: 0.5, sunY: 0.01, glow: 0.32, amp: 0.04, ridges: ['#c9a8b8', '#a88aa0', '#7a6a8a', '#5a4a6a'], lake: ['#f6c8a8', '#b89ac0', '#5a5a8a'], glint: '#fff4dc' },
    halo: { rings: ['#c9a25a', '#e8cf9a', '#f2b8b0'], body: '#c9a25a', metal: 1.0, rough: 0.15, emit: 0.1 },
    plaque: { bg: '#f6f2ee', ink: '#3a3028', sub: '#8a7a6a', edge: 'line', line: '#c9a25a', center: true, upper: true, weight: 400 },
    glass: { sheen: 0.14, vignette: 0.12 },
    light: { sky: '#fff8f2', ground: '#c9b8a8', hemi: 0.55, keyCol: '#ffe6cc', key: 0.5, fillCol: '#e8dcf2', fill: 0.15 }
  },
  {
    id: 'cinema', name: '90s Cinema', blurb: 'Aubergine walls, a confetti carpet, chrome frames, a city-dark lake and stars.',
    font: 'geo', air: '#1e1028', exposure: 1.05, fog: [15, 36],
    env: ['#4a2a6a', '#2a1640', '#3a1a3a', '#1a0e24', '#0e0814'],
    cove: ['#ff7ad0', '#5ad6ff'], ceil: '#1e1028', trim: '#c8ccd4', skirt: '#140a1c', trimMetal: 0.95, trimRough: 0.2,
    reveal: { c: '#5ad6ff', a: 0.8 },
    floor: { kind: 'confetti', base: ['#1a1440', '#120e30'], a: '#1a1440', cols: ['#ff7ad0', '#5ad6ff', '#ffd23a', '#7aff9a', '#ff7a3a'], rough: 0.95, env: 0.1, edge: 0.3, grain: 14 },
    wall: { kind: 'plaster', base: ['#3a1a4a', '#2e1440'], shade: '#160a20', a: '#46205a', b: '#24102e', amt: 0.12, slot: 'frame', slotLine: '#c8ccd4', wash: ['#ff7ad0', '#5ad6ff'], washA: 0.3, coveA: 0.15 },
    skylight: { stops: ['#2a1a50', '#140c30', '#07040f'], stars: true },
    land: { seed: 221, sky: night.sky, stars: true, ridges: ['#2a2050', '#1e1640', '#140e2e', '#0a0618'], lake: ['#2a2050', '#140e2e', '#07040f'], trees: '#05030a' },
    halo: { rings: ['#ff7ad0', '#5ad6ff', '#ffd23a'], body: '#c8ccd4', metal: 1.0, rough: 0.15, emit: 0.45 },
    plaque: { bg: '#140a1c', ink: '#ffffff', sub: '#ff7ad0', edge: 'line', line: '#5ad6ff', upper: true, weight: 800 },
    glass: { sheen: 0.06, vignette: 0.4 },
    light: { sky: '#6a4a9a', ground: '#0e0814', hemi: 0.45, keyCol: '#ffb0e6', key: 0.45, fillCol: '#5ad6ff', fill: 0.3 }
  },
  {
    id: 'sumi', name: 'Sumi Ink', blurb: 'Rice-paper walls washed with ink mountains, charcoal floor, black frames, a grey dawn.',
    font: 'serif', air: '#ece9e2', exposure: 0.96,
    env: ['#ffffff', '#f2efe8', '#e2ded6', '#a8a49c', '#3a3a3a'],
    cove: ['#ffffff', '#ffffff'], ceil: '#f2efe8', trim: '#1a1a1a', skirt: '#1a1a1a',
    reveal: { c: '#b3261e', a: 1 },
    floor: { kind: 'planks', base: ['#3a3836', '#2c2a28'], a: '#3a3836', b: '#141312', size: 0.2, len: 2.2, jit: 14, rough: 0.5, env: 0.5, edge: 0.2 },
    wall: { kind: 'inkwash', base: ['#f4f1ea', '#ece8df'], a: '#f4f1ea', b: '#1a1a1a', slot: 'none', coveA: 0, grain: 10 },
    skylight: { stops: ['#ffffff', '#f2efe8', '#dedad2'], lattice: 'rgba(26,26,26,0.85)' },
    land: { seed: 231, sky: ['#d6d4cf', '#e2e0da', '#ece9e2', '#f2efe8', '#f4f1ea'], sun: '#b3261e', disc: '#b3261e', sunR: 30, sunX: 0.68, sunY: 0.35, glow: 0.02, amp: 0.26, ridges: ['#d2cfc8', '#a8a59e', '#6e6c66', '#2c2b29'], lake: ['#e6e3dc', '#c2bfb8', '#8a8780'], trees: '#1a1a1a' },
    halo: { rings: ['#1a1a1a', '#b3261e', '#6e6c66'], body: '#1a1a1a', metal: 0.2, rough: 0.5, emit: 0.05 },
    plaque: { bg: '#f4f1ea', ink: '#1a1a1a', sub: '#b3261e', edge: 'none', weight: 500 },
    glass: { sheen: 0.08, vignette: 0.12 },
    light: { sky: '#ffffff', ground: '#8a8780', hemi: 0.6, keyCol: '#ffffff', key: 0.35, fillCol: '#eceae4', fill: 0.15 }
  },
  {
    id: 'cork', name: 'Cork & Felt', blurb: 'Warm cork walls, sage felt carpet, ash frames, soft studio quiet, a mossy fjord.',
    font: 'sans', air: '#d8c8b0', exposure: 0.97,
    env: ['#fff8ec', '#efe0c8', '#c9a87a', '#8a9a7a', '#4a5a42'],
    cove: ['#fff2da', '#fff2da'], ceil: '#efe6d6', trim: '#e2d2b4', skirt: '#6a7a5a',
    reveal: { c: '#e2d2b4', a: 0.5 },
    floor: { kind: 'rug', base: ['#8a9a7a', '#7a8a6a'], a: '#8a9a7a', cols: ['#8a9a7a', '#7d8e6e'], size: 0.6, rugR: 3.6, rough: 1, env: 0.05, edge: 0.2, grain: 20 },
    wall: { kind: 'terrazzo', base: ['#c49a6a', '#b88c5c'], shade: '#8a6440', a: '#c49a6a', cols: ['#8a5e34', '#d8b48a', '#6e4a28', '#e6c69a'], chip: 3, slot: 'inset', slotFill: '#c9a070', slotLine: '#5a3a1e', coveA: 0, grain: 14 },
    skylight: { stops: ['#ffffff', '#f6f0e6', '#e6dccb'], clouds: '#ffffff' },
    land: { seed: 241, sky: ['#9ab0b8', '#b8c8c8', '#d2dcd6', '#e2e6de', '#ebece4'], clouds: '#f2f4f0', cloudFlat: 0.25, amp: 0.24, ridges: ['#b8c4b0', '#8aa080', '#5e7a54', '#3a5434'], lake: ['#c8d2cc', '#8aa0a0', '#4a6266'], trees: '#2a3a26' },
    halo: { rings: ['#6a7a5a', '#c49a6a', '#e2d2b4'], body: '#e2d2b4', metal: 0.1, rough: 0.7, emit: 0.05 },
    plaque: { bg: '#e2d2b4', ink: '#3a2a1a', sub: '#6a5a46', edge: 'none', weight: 600 },
    glass: { sheen: 0.1, vignette: 0.15 },
    light: { sky: '#fff6e6', ground: '#6a7a5a', hemi: 0.55, keyCol: '#ffe8c8', key: 0.45, fillCol: '#dfe8dc', fill: 0.15 }
  }
];

/* ---------- the broadcast studio: one set, four colourways ----------
   Dark, glossy and lit like a television set on election night. These
   dress the room with real set pieces (studio.js), not just paint. */
function studio(id, name, blurb, accent, accent2, extra = {}) {
  return Object.assign({
    id, name, blurb, font: 'grot', tone: 'aces',
    air: '#04060b', exposure: 1.15, fog: [11, 32],
    env: ['#0e1220', '#06080e', '#121828', '#05060a', '#020305'],
    cove: [accent, accent2], ceil: '#030406', trim: '#15171c', skirt: '#0a0b0e', trimMetal: 0.85, trimRough: 0.28,
    reveal: { c: accent, a: 1 },
    floor: { kind: 'tiles', base: ['#07080b', '#040506'], a: '#07080a', b: '#010102', size: 1.2, grout: 0.003, jit: 3, gloss: true, rough: 0.06, cc: 0.02, env: 1.4, edge: 0.25, grain: 2, poolA: 0 },
    wall: { kind: 'slats', base: ['#0b0d12', '#08090d'], shade: '#030406', a: '#0e1016', b: '#020304', size: 0.12, gap: 0.008, jit: 7,
            slot: 'flat', slotFill: '#040508', leds: [{ y: 0.15, c: accent, t: 0.012 }, { y: 3.1, c: accent2, t: 0.009 }], ledI: 2.2,
            coveA: 0, rough: 0.55, metal: 0.2, env: 0.7, grain: 3 },
    skylight: { off: true, stops: ['#000000', '#000000'] },
    land: { city: '#ffd9a6', city2: '#a8ccff', beacon: '#ff3b30', stars: true,
            sky: ['#010208', '#040818', '#0b1434', '#16224c', '#22305e'], lake: ['#0f1630', '#060a18', '#010207'], ridges: [] },
    halo: { rings: [accent, accent2, '#ffffff'], body: '#0e1014', metal: 0.9, rough: 0.2, emit: 2.2 },
    plaque: { edge: 'chyron', bg: 'rgba(8,12,26,0.94)', bg2: 'rgba(8,12,26,0.55)', line: accent, ink: '#ffffff', band: '#f2f4f8', bandInk: '#0b0c10' },
    glass: { sheen: 0.04, vignette: 0 },
    light: { sky: '#1c2440', ground: '#000000', hemi: 0.3, keyCol: '#ffffff', key: 0.7, fillCol: accent, fill: 0.3 },
    studio: { accent, accent2, white: '#f2f5ff', haze: 0.075, mirror: 0.34 }
  }, extra);
}

export const STUDIOS = [
  studio('studio-election', 'Election Night', 'Red and blue LED lines on black, a mirror floor, beams in the haze, a city skyline behind the desk.', '#e4002b', '#1f6bff'),
  studio('studio-ops', 'Control Room', 'All cyan on graphite, cool white key light, the same set read as a newsroom at 3 a.m.', '#19d3ff', '#0a6cff'),
  studio('studio-lab', 'Lab After Dark', 'Your purple and teal, as studio light: violet LEDs, teal underglow, black gloss.', '#7a5cff', '#14c8b8'),
  studio('studio-gold', 'Gold Hour', 'Warm amber and ember orange on black, like a late-night talk-show set.', '#ffb547', '#ff6a2a')
];

export const DEFAULT_STYLE = 'studio-ops';

/* the style named in the address (?style=noir), or the default; ?style=house for the old neumorphic room */
export function chosenStyle() {
  try {
    /* the Control Room set is the house look now; ?style=house brings back the old one */
    const id = new URLSearchParams(location.search).get('style') || DEFAULT_STYLE;
    return STYLES.concat(STUDIOS).find(s => s.id === id) || null;
  } catch (_) { return null; }
}
