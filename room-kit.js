import { block } from './soft.js';
import { roomLight } from './light-room.js';
import { prop, propMat } from './props.js';
import { roundShapes } from './round-shapes.js';
import { roomRadio, muteKey } from './room-radio.js';
import { softBox, softCyl, soften } from './soft.js';
import { envData, envTexture } from './photo.js';
import { plaster } from './photo-room.js';
import { toyShapes } from './toy-shapes.js';
import { wallMirror } from './avatar-room.js';
import { crowd, castFor } from './people/crowd.js';   /* real people, not blocks */
/* ---------------------------------------------------------------------------
   What the rooms behind the street's doors are built with.

   The same economy as the street: four shapes (box, cylinder, cone, ball)
   drawn as instances in a handful of materials, painted textures, light as
   painted pools and halos, plus one or two real lights where it matters.
   A room made with this kit gets a floor, walls and a ceiling, a door back
   to the street, seats you can press to sit on, and the space API the lab
   expects (group, console, update, arm, allOff, start, floor, hud).
   --------------------------------------------------------------------------- */
/* one leaf: from its stalk at 0,0,0 it rises and bows over, toward +z; folded a little along its middle */
export function frond(THREE, n = 10) { const P = [], I = [], U = []; for (let i = 0; i <= n; i++) { const u = i / n, a = u * 1.75, y = Math.sin(a) * .62, z = (1 - Math.cos(a)) * .62 + u * .12, w = u < .22 ? .012 : .15 * Math.pow(Math.sin(Math.PI * Math.pow((u - .22) / .78, .72)), .85) + .002; for (let k = -2; k <= 2; k++) { const v = k / 2; P.push(v * w, y + Math.abs(v) * w * .35 * Math.cos(a) + Math.sin(u * 19) * .006 * Math.abs(v), z - Math.abs(v) * w * .35 * Math.sin(a)); U.push(v * .5 + .5, u); } } for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
/* light lying on a floor: it brightens what is dark and can never burn out what is already white */
export function poolMat(THREE, map) { const m = new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, ' gl_FragColor.rgb *= gl_FragColor.a; }'); }; m.customProgramCacheKey = () => 'pool'; return m; }
/* what stands on shelves. book: a cloth spine with its gilt bands and title, pale pages on top; pack: a box or a tin with its label, a
   picture and a few lines. All drawn by the material, each different by where it stands. */
function goods(THREE, MATS) { for (const kind of ['book', 'pack']) { const m = new THREE.MeshStandardMaterial({ roughness: kind === 'book' ? .78 : .5, envMap: MATS.plain.envMap, envMapIntensity: .35 }); soften([m]); const was = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = function (s, r) { was.call(this, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGo, vGn, vGs; varying vec4 vGr;').replace('#include <project_vertex>', `vGo = position; vGn = normal; vGs = vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) ); { vec3 q = instanceMatrix[3].xyz * vec3( 12.9898, 78.233, 37.719 ); float h = sin( q.x + q.y + q.z ) * 43758.5453; vGr = fract( vec4( h, h * 1.37, h * 2.11, h * 3.71 ) ); }\n#include <project_vertex>`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGo, vGn, vGs; varying vec4 vGr; float gh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); } float bx( vec2 p, vec2 a, vec2 b, float e ) { vec2 q = smoothstep( a - e, a + e, p ) * ( 1. - smoothstep( b - e, b + e, p ) ); return q.x * q.y; }').replace('#include <color_fragment>', '#include <color_fragment>\n' + (kind === 'book' ? `{ vec3 c = diffuseColor.rgb; float e = fwidth( vGo.y ) * .8, fine = 1. - smoothstep( .004, .02, e ); if ( vGn.y > .7 ) { float ed = step( .38, abs( vGo.x ) ); c = mix( vec3( .78, .71, .56 ) * ( .8 + .25 * sin( vGo.x * vGs.x * 9000. ) ), c, ed ); }
            else if ( abs( vGn.z ) > .5 ) { vec3 gilt = mix( vec3( .74, .55, .22 ), vec3( .88, .84, .74 ), step( .6, vGr.x ) ); float b = 0.; float y1 = .30 + .12 * vGr.y, y2 = -.28 - .12 * vGr.z; for ( int i = 0; i < 2; i ++ ) { float y0 = i == 0 ? y1 : y2; b = max( b, 1. - smoothstep( .006, .006 + e, abs( vGo.y - y0 ) ) ); b = max( b, 1. - smoothstep( .003, .003 + e, abs( vGo.y - y0 + .022 ) ) ); }
              if ( vGr.w > .55 ) { float pl = bx( vGo.xy, vec2( -.46, -.02 ), vec2( .46, .20 ), e ); c = mix( c, c * .35, pl ); } float ln = floor( ( vGo.y + .3 ) * 62. ), on = step( .34, gh( vec2( ln, floor( vGr.x * 99. ) ) ) ); float wd = .12 + .2 * gh( vec2( ln, 7. ) ); float tt = on * step( -.02, vGo.y ) * step( vGo.y, .2 ) * ( 1. - smoothstep( wd, wd + .05, abs( vGo.x ) ) ) * ( .5 + .5 * step( .3, fract( ( vGo.y + .3 ) * 62. ) ) ); c = mix( c, gilt, max( b, tt * .85 ) * fine * step( .12, vGr.z ) ); c *= .82 + .18 * sqrt( max( 0., 1. - vGo.x * vGo.x * 3.4 ) ); } diffuseColor.rgb = c; }`
        : `{ vec3 c = diffuseColor.rgb; bool tin = abs( vGn.x ) > .2 && abs( vGn.z ) > .2 || length( vGo.xz ) > .4995 && length( vGo.xz ) < .5005; float u = tin ? atan( vGo.x, -vGo.z ) / 1.15 * .5 : ( abs( vGn.z ) > .5 ? -vGo.x * sign( vGn.z ) : vGo.z * sign( vGn.x ) ); vec2 p = vec2( u, vGo.y ); float e = max( fwidth( p.y ), .002 ) * .8, fine = 1. - smoothstep( .01, .05, e ), lum = dot( c, vec3( .3, .59, .11 ) ); vec3 ink = lum > .45 ? c * .22 : vec3( .95, .93, .86 ), pale = mix( vec3( .96, .94, .88 ), c, .12 );
            if ( abs( vGn.y ) < .5 && abs( p.x ) < .5 ) { float lo = -.36 + .2 * vGr.x, hi = lo + .46; float lb = bx( p, vec2( -.42, lo ), vec2( .42, hi ), e ); if ( vGr.y > .35 ) c = mix( c, pale, lb ); else c = mix( c, c * .55, bx( p, vec2( -.5, lo ), vec2( .5, hi ), e ) );
              vec3 ac = .5 + .5 * cos( 6.283 * ( vGr.z + vec3( 0., .33, .67 ) ) ); float rd = length( ( p - vec2( -.17, ( lo + hi ) * .5 ) ) * vec2( 1., vGs.y / max( vGs.x, .02 ) ) ); c = mix( c, ac * .75, lb * ( 1. - smoothstep( .15, .15 + e * 2., rd ) ) ); float ln = floor( ( p.y - lo ) * 22. ), tx = step( .42, fract( ( p.y - lo ) * 22. ) ) * step( 2., ln ) * step( ln, 8. ) * step( .06, p.x ) * step( p.x, .12 + .26 * gh( vec2( ln, vGr.w * 40. ) ) ); c = mix( c, vGr.y > .35 ? vec3( .12 ) : ink, tx * lb * fine * .8 );
              float nm = floor( ( p.x + .4 ) * 9. ), tp = bx( p, vec2( -.36, hi + .07 ), vec2( .36, hi + .19 ), e ) * step( .16, fract( ( p.x + .4 ) * 9. ) ) * step( .12, gh( vec2( nm, vGr.x * 50. ) ) ); c = mix( c, ink, tp * fine ); } diffuseColor.rgb = c; }`)); }; m.customProgramCacheKey = () => kind + key; MATS[kind] = m; } }
/* three flowers, their stalk end at 0, opening upward, about a hand across at size 1 */
function blooms(THREE, n) { const petal = (w, l, cup, tilt, yaw, y, P, N, I) => { const s = n, o = P.length / 3, v = new THREE.Vector3(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')); for (let i = 0; i <= s; i++) { const u = i / s, ww = w * Math.pow(Math.sin(Math.PI * Math.min(.97, .12 + u * .78)), .7); for (let k = -1; k <= 1; k++) { v.set(k * ww * .5, u * l, cup * (u * u - Math.abs(k) * .35 * u) * l).applyQuaternion(q); P.push(v.x, v.y + y, v.z); } } for (let i = 0; i < s; i++) for (let k = 0; k < 2; k++) { const a = o + i * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }, mk = f => { const P = [], I = []; f((...a) => petal(...a, P, null, I)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  return { rose: mk(p => { for (let i = 0; i < 5; i++) p(.34, .42, -.25, .18, i * 1.257, .06); for (let i = 0; i < 6; i++) p(.46, .52, .18, .55, i * 1.047 + .3, .02); for (let i = 0; i < 6; i++) p(.54, .54, .55, .95, i * 1.047 + .8, 0); }), tulip: mk(p => { for (let i = 0; i < 6; i++) p(.44, .78, -.16, .30 + (i % 2) * .08, i * 1.047, 0); }), daisy: mk(p => { for (let i = 0; i < 15; i++) p(.15, .52, .10, 1.32 + (i % 3) * .07, i * .4189, .02); }) }; }
export function roomKit({ THREE, scene, camera, renderer, low = false, click = () => {}, leave = () => {}, sitAt = null, standUp = () => {} }, seed = 7) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const keys = [], ticks = [], starts = [], stops = [];
  const rnd = (() => { let s = seed * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const pick = a => a[Math.floor(rnd() * a.length)];
  const mirror = o => wallMirror(THREE, renderer, group, { low, ...o });
  const aniso = Math.min(low ? 2 : 8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
  const tex = (w, h, draw, rx = 0, ry = 0) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); } return t; };
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = !!mat.isMeshStandardMaterial; group.add(m); return m; };
  const basic = (map, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }, o));
  const lit = (map, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map, roughness: .8 }, o));
  const ENV = (() => { const D = envData(THREE, 'room'); if (D) return envTexture(THREE, D);   /* the light of a real room, lamps and window */ const t = tex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a3530'); gr.addColorStop(.5, '#1a1816'); gr.addColorStop(1, '#2a2622'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rnd() * w, y = h * (.15 + rnd() * .35), r = 4 + rnd() * 9, rg = g.createRadialGradient(x, y, 0, x, y, r * 2); rg.addColorStop(0, 'rgba(255,236,200,1)'); rg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = rg; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); } }); t.mapping = THREE.EquirectangularReflectionMapping; return t; })();
  const MATS = {
    plain: new THREE.MeshStandardMaterial({ roughness: .72, envMap: ENV, envMapIntensity: .35 }),
    gloss: new THREE.MeshStandardMaterial({ roughness: .28, metalness: .1, envMap: ENV, envMapIntensity: .7 }),
    metal: new THREE.MeshStandardMaterial({ roughness: .3, metalness: .9, envMap: ENV, envMapIntensity: 1.3 }),
    glass: new THREE.MeshStandardMaterial({ roughness: .05, metalness: .3, transparent: true, opacity: .35, envMap: ENV, envMapIntensity: 1.6 }),
    glow: new THREE.MeshBasicMaterial({ toneMapped: false }),
    cloth: new THREE.MeshStandardMaterial({ roughness: .95, envMap: ENV, envMapIntensity: .3 }),   /* anything woven: rugs, cushions, curtains */
    leaf: new THREE.MeshStandardMaterial({ roughness: .48, envMap: ENV, envMapIntensity: .5, side: THREE.DoubleSide }),
  }; MATS.cloth.userData.weave = 1;
  MATS.prop = propMat(THREE, ENV); soften(Object.values(MATS).filter(m => m !== MATS.prop));   /* soft.js: nothing blocky */
  goods(THREE, MATS); MATS.toy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, envMap: ENV, envMapIntensity: .6, side: THREE.DoubleSide }); MATS.plush = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, envMap: ENV, envMapIntensity: .25 });
  const GEOS = { box: softBox(THREE), pill: softBox(THREE, { pill: 2 }), cyl: softCyl(THREE, low ? 26 : 40), thin: softCyl(THREE, low ? 7 : 12), mid: softCyl(THREE, low ? 14 : 22), cone: softCyl(THREE, low ? 26 : 40, .2), sph: new THREE.SphereGeometry(.5, low ? 18 : 28, low ? 12 : 18), pot: new THREE.LatheGeometry([[0, 0], [.31, 0], [.35, .03], [.45, .80], [.5, .82], [.5, 1], [.45, 1], [.43, .88], [0, .88]].map(q => new THREE.Vector2(...q)), low ? 16 : 32), frond: frond(THREE, low ? 6 : 12), blade: (() => { const n = low ? 6 : 10, P = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, w = .5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .8) + .01; for (let k = -2; k <= 2; k++) { const v = k / 2; P.push(u - .5, .5 - 1.6 * (u - .5) * (u - .5) * 2 + Math.abs(v) * .5 - .25, v * w); } } for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })() };
  GEOS.rock = (() => { const g = new THREE.SphereGeometry(.5, low ? 22 : 40, low ? 14 : 26), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .10 * Math.sin(v.x * 9 + 1) * Math.cos(v.z * 8) + .07 * Math.sin(v.y * 13 + v.x * 6) + .035 * Math.sin(v.z * 27 + v.y * 19) * Math.cos(v.x * 23); p.setXYZ(i, v.x * k, v.y * k * .94, v.z * k); } g.computeVertexNormals(); return g; })();
  GEOS.crate = new THREE.BoxGeometry(1, 1, 1); Object.assign(GEOS, roundShapes(THREE, low)); Object.assign(GEOS, blooms(THREE, low ? 3 : 5));
  /* a cut flower, its head at (x, y, z), facing up and a little outward */
  const bloom = (x, y, z, s, c, kind = pick(['rose', 'rose', 'daisy', 'tulip']), lean = .5) => { const a = rnd() * 6.283; put(kind, 'leaf', s, s, s, x, y, z, c, lean * Math.cos(a) * rnd(), a, lean * Math.sin(a) * rnd()); if (kind === 'daisy') put('sph', 'plain', s * .26, s * .14, s * .26, x, y + s * .05, z, '#e0a820'); };
  const isLeaf = (sx, sy, sz, c) => { if (sy > Math.max(sx, sz) * .2 || sx < .12) return false; const q = _lc.set(c); return q.g > q.r * 1.25 && q.g > q.b * 1.15; }, _lc = new THREE.Color();
  const lists = {}, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  let frame = new THREE.Matrix4();
  /* Two faces in exactly the same place flicker. So every piece is a hair bigger than the one put before it (a tenth of a
     millimetre a side, twenty-nine sizes in turn): laid flush, the later one always wins, and nobody can see the difference. */
  let nth = 0; const hair = s => nth * Math.min(.0002, Math.abs(s) * .002);
  const put = (shape, mat, sx, sy, sz, x, y, z, color = '#ffffff', rx = 0, ry = 0, rz = 0) => { if (shape === 'sph' && mat === 'plain' && isLeaf(sx, sy, sz, color)) { shape = 'blade'; mat = 'leaf'; sy = sx * .22; } if (shape === 'cyl') { const w = Math.max(sx, sz); if (w < .05) shape = 'thin'; else if (w < .16) shape = 'mid'; } nth = (nth + 1) % 29; sx += hair(sx); sy += hair(sy); sz += hair(sz); _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(frame); (lists[mat + '|' + shape] ??= []).push({ m: _m.clone(), c: new THREE.Color(color) }); };
  /* a plant in its pot: long leaves from one heart, each bowing its own way */
  const greenery = (x, z, s = 1, pot = '#b0643a', n = 0) => { put('pot', 'plain', .46 * s, .44 * s, .46 * s, x, 0, z, pot); put('cyl', 'plain', .4 * s, .03, .4 * s, x, .39 * s, z, '#2a1d14'); const N = n || (low ? 12 : 24), G = [['#2c5a2a', '#356a30', '#25502a'], ['#3f6a34', '#4c7a3c', '#33592c'], ['#1f4a34', '#2a5c3e', '#1a4030']][Math.floor(rnd() * 3)]; for (let i = 0; i < N; i++) { const a = i * 2.4 + rnd() * .5, k = i / N, up = 1.5 - k * .75 + rnd() * .2, L = s * (.75 + rnd() * .45); put('frond', 'leaf', L * (1 + rnd() * .5), L * up, L * (.55 + k * .75), x + Math.sin(a) * .05 * s, .38 * s, z + Math.cos(a) * .05 * s, pick(G), 0, a); } };
  const at = (x, z, ry, fn, y = 0) => { const keep = frame; frame = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)).premultiply(keep); fn(); frame = keep; };
  const world = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(frame);
  const pools = [], halos = { s: [], m: [], l: [] };
  /* pool: light lying on a surface. Flat on the floor by default; give rx/ry to lay it on a wall */
  const pool = (x, y, z, sx, sz, color, k = 1, rx = 0, ry = 0) => pools.push([x, y, z, sx, sz, new THREE.Color(color).multiplyScalar(k), rx, ry]);
  const AIR = low || !renderer ? null : roomLight({ THREE, renderer, scene, group, ENV, fine: !(navigator.maxTouchPoints > 1) && !/Quest|Oculus/.test(navigator.userAgent) });   /* light-room.js */
  const halo = (x, y, z, color, size = 'm', k = 1, lit = true) => { halos[size].push([x, y, z, new THREE.Color(color).multiplyScalar(k)]); if (AIR && lit && size !== 's' && y > .25) AIR.lamp(x, y, z, color, { m: .10, l: .42 }[size] * Math.min(k, 1.2)); };
  const bulb = (x, y, z, color, k = 1, spot = true, r = 0) => { if (!AIR) return; AIR.lamp(x, y, z, color, k, spot); if (r) AIR.beam(x, y, z, r, y - .02, color, .20 * k); }, shaft = (...a) => { if (AIR) AIR.shaft(...a); };

  /* floor, ceiling and four walls, facing in. Each takes a material (see lit/basic) */
  let W = 10, D = 10, H = 3.5;
  const shell = (w, d, h, { floor, ceil, wall, walls = {} }) => { W = w; D = d; H = h;
    plane(w, d, floor, 0, 0, 0, 0, -Math.PI / 2); plane(w, d, plaster(THREE, ceil, w, d, ENV), 0, h, 0, 0, Math.PI / 2);
    const m = k => plaster(THREE, walls[k] || wall, k === 'n' || k === 's' ? w : d, h, ENV);
    if (m('n')) plane(w, h, m('n'), 0, h / 2, -d / 2, 0); if (m('s')) plane(w, h, m('s'), 0, h / 2, d / 2, Math.PI);
    if (m('w')) plane(d, h, m('w'), -w / 2, h / 2, 0, Math.PI / 2); if (m('e')) plane(d, h, m('e'), w / 2, h / 2, 0, -Math.PI / 2); };

  /* the way back out: a door in a wall, an EXIT light over it */
  const doors = [];
  const tagTex = text => tex(512, 112, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,10,16,.88)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); g.lineWidth = 4; g.strokeStyle = '#7fd4ff'; g.stroke();
    g.fillStyle = '#eaf6ff'; g.font = '600 50px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3, w - 40); });
  const exitDoor = (x, z, ry, { color = '#3a2a1e', label = 'La rue', go = leave } = {}) => { const base = new THREE.Group(); base.position.set(x, 0, z); base.rotation.y = ry; group.add(base);
    const t = tex(128, 256, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .12})`; g.fillRect(rnd() * w, 0, 1 + rnd() * 2, h); }
      g.fillStyle = '#0a0d14'; g.fillRect(22, 22, w - 44, h * .42); const sg = g.createLinearGradient(0, 22, 0, h * .5); sg.addColorStop(0, 'rgba(60,80,140,.6)'); sg.addColorStop(1, 'rgba(255,180,110,.5)'); g.fillStyle = sg; g.fillRect(22, 22, w - 44, h * .42);
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#c9a227'; g.fillRect(w - 26, h * .52, 10, 28); });
    const mat = new THREE.MeshBasicMaterial({ map: t }), piv = new THREE.Group(); piv.position.x = -.5; base.add(piv);
    const leaf = new THREE.Mesh(block(THREE, 1, 2.2, .05), mat); leaf.position.set(.5, 1.1, .04); piv.add(leaf);
    const fr = new THREE.Mesh(block(THREE, 1.2, 2.32, .06), new THREE.MeshStandardMaterial({ color: '#17120e', roughness: .6 })); fr.position.set(0, 1.16, -.01); base.add(fr);
    const ex = new THREE.Mesh(new THREE.PlaneGeometry(.62, .22), new THREE.MeshBasicMaterial({ toneMapped: false, map: tex(256, 92, (g, w, h) => { g.fillStyle = '#0c2414'; g.fillRect(0, 0, w, h); g.shadowColor = '#3dff8a'; g.shadowBlur = 16; g.fillStyle = '#5dffa0'; g.font = '900 64px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SORTIE', w / 2, h / 2 + 4, w - 20); }) })); ex.position.set(0, 2.52, .04); base.add(ex);
    { const mk = muteKey(THREE); mk.position.set(1.02, 1.4, .05); base.add(mk); keys.push(mk); }   /* by the door: the music, on or off */
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .22), new THREE.MeshBasicMaterial({ map: tagTex(label), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); tag.position.set(0, 2.85, .1); tag.renderOrder = 6; base.add(tag);
    const d = { leaf, piv, mat, tag, hover: 0, open: 0, want: 0, busy: 0 };
    leaf.name = 'room-door'; leaf.userData = { hover: 0, onSelect: () => { if (d.busy) return; d.busy = 1; click(); d.want = 1; setTimeout(() => { go(); setTimeout(() => { d.want = 0; d.busy = 0; }, 900); }, 400); } };
    keys.push(leaf); doors.push(d); const p = new THREE.Vector3(0, 2.5, .3).applyMatrix4(base.matrixWorld.compose(base.position, base.quaternion, base.scale)); halo(p.x, p.y, p.z, '#3dff8a', 'm', .35); return d; };

  /* seats: press one and you sit; walk off and you stand */
  /* ---- the room's people. guy(x, z, ry, {sit: seat height, s: size, hat, apron, hair, talk, walk}): in the furniture's frame, facing its
     own -z. They come in when somebody does and are put away when the room empties. ---- */
  const cast = [], used = {}; let folk = null;
  const hatOn = (p, kind) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: kind, roughness: .85 }), c = new THREE.Color(kind), top = p.M.h * 1 - p.M.bones[5][1], add = (geo, y, z = 0, sy = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(0, y, z); o.scale.y = sy; g.add(o); return o; };
    if (p.elf) { add(new THREE.ConeGeometry(.1, .3, 18), top + .07).rotation.x = -.2; } else if (c.r + c.g + c.b > 1.9) { add(new THREE.CylinderGeometry(.098, .092, .1, 24), top - .02); add(new THREE.SphereGeometry(.13, 20, 12), top + .07, 0, .55); } else { add(new THREE.SphereGeometry(.112, 22, 12, 0, 7, 0, 1.6), top - .065, -.004, .8); const v = add(new THREE.CylinderGeometry(.1, .1, .012, 20, 1, false, -1.2, 2.4), top - .055, .062); v.rotation.x = .16; }
    p.bones[5].add(g); };
  const guy = (x, z, ry, o = {}) => { const sit = o.sit, w = new THREE.Vector3(x, 0, z).applyMatrix4(frame), f = new THREE.Vector3(-Math.sin(ry), 0, -Math.cos(ry)).transformDirection(frame), kid = (o.s || 1) < .8, white = /^#(f4f1e8|c8c8c8|7a7a7a)$/.test(o.hair || '');
    if (sit) sitters.push({ x: w.x, y: 0, z: w.z }); const id = o.id || (o.apron ? 'waiter' : white ? (rnd() < .5 ? 'm4' : 'f5') : castFor({ kid, elf: !!(o.hat && o.skin) }, rnd, used)), elf = kid && o.hat && o.skin;
    cast.push([id, { x: w.x, y: w.y + (o.y || 0), z: w.z, yaw: Math.atan2(f.x, f.z), mode: o.walk ? 'walk' : sit ? 'sit' : 'stand', v: o.walk || 0, seat: sit || .46, scale: kid ? (o.s || 1) * 1.2 : 1, talk: o.talk ?? rnd() < .3, style: Math.floor(rnd() * 4), seed: rnd(), elf, carry: o.carry, noLook: o.noLook, ...(o.more || {}), onReady: p => { if (o.hat) hatOn(p, o.hat); if (o.onReady) o.onReady(p); } }]); };
  starts.push(() => { if (!cast.length) return; folk ??= crowd({ THREE, parent: group, camera, low }); if (!folk.list.length) for (const [id, o] of cast) folk.add(id, { ...o }); });
  stops.push(() => { if (folk) folk.clear(); });
  ticks.push((t, dt) => { if (folk) folk.update(t, Math.min(dt, .1)); });
  const sitters = [];   /* where the room's own people are sitting: press a seat that is taken and you get the free one nearest to it, not somebody's lap */
  const taken = st => sitters.some(p => Math.hypot(p.x - st.x, p.z - st.z) < .34);
  const freeSeat = st => { if (!taken(st)) return st; const free = seats.filter(o => !taken(o)).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z)); return free[0] || st; };
  let adrift = () => false;   /* a room may let you wander far from your seat and still call it yours (the planetarium, out among the stars) */
  const seats = []; let mySeat = null, seatClock = 0; const seatMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), _h = new THREE.Vector3();
  const seat = (x, z, yaw, drop = .38, y0 = 0, size = .5) => { const w = world(x, y0, z), f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).transformDirection(frame), st = { x: w.x, z: w.z, y: w.y, yaw: Math.atan2(-f.x, -f.z), drop };   /* y: how high the ground under the seat is */
    const hit = new THREE.Mesh(block(THREE, size, .6, size), seatMat); hit.position.set(st.x, st.y + .6, st.z); hit.name = 'room-seat'; group.add(hit);
    hit.userData = { hover: 0, onSelect: () => { if (!sitAt) return; click(); const at = freeSeat(st); mySeat = at; sitAt({ x: at.x, z: at.z, yaw: at.yaw, drop: at.drop - at.y }); } }; keys.push(hit); seats.push(st); return st; };

  /* a chair: you sit facing its own -z. The back is held by the two rear posts, which are its rear legs */
  const chair = (x, z, ry, c = '#6a4628', drop = .36, legs = '#1c1c1e', free = true) => at(x, z, ry, () => { put('chair', 'prop', 1, 1, 1, 0, 0, 0, c); if (free) seat(0, 0, 0, drop); });

  /* the lamps' light, and the shadows it throws. Drawn once: the furniture does not move. Not on the lightest headsets.
     lamp(hemisphere, k): called by a room with its own sky, whose even light gives way to one that has a direction */
  let sunL = null, drawn = 0; const lamp = (hemi, k = 1, col = '#fff1dc', from = [.62, 1, .5]) => { if (low || !renderer) return; const I = hemi.intensity; hemi.intensity = I * .40; sunL = new THREE.DirectionalLight(col, I * .85 * k); sunL.userData.from = from; group.add(sunL, sunL.target); };
  const sunny = () => { if (!sunL) return; const [a, b, c] = sunL.userData.from, R = Math.hypot(W, D) / 2 + .5; sunL.position.set(a * 6, H + b * 5, c * 6); sunL.castShadow = true; const s = sunL.shadow, q = s.camera; s.mapSize.set(2048, 2048); q.left = -R; q.right = R; q.top = R; q.bottom = -R; q.near = .5; q.far = H + 20; s.bias = -.0006; s.normalBias = .03; s.radius = 3; s.autoUpdate = false; s.needsUpdate = true; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; ticks.push(() => { if (drawn < 40 && drawn++ % 8 === 0) s.needsUpdate = true; }); starts.push(() => { drawn = 0; }); };

  /* turn the lists into meshes: call once, when everything has been put */
  /* what stands on the floor takes the light from it: one soft dark patch under each thing, by its own shape and its height off the ground */
  /* a model's own measure: the matrix of the box it really fills (a model is drawn at scale 1, whatever its size) */
  const _b = new THREE.Matrix4(), _c = new THREE.Vector3(), _z = new THREE.Vector3(), filled = (key, m) => { const sh = key.split('|')[1]; if (!key.startsWith('prop|')) return m; const g = GEOS[sh] ??= prop(THREE, sh, low); if (!g) return m; if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getCenter(_c); g.boundingBox.getSize(_z); return m.clone().multiply(_b.makeScale(_z.x, _z.y, _z.z).setPosition(_c.x, _c.y, _c.z)); };
  const grounded = () => { const L = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (const [k, l] of Object.entries(lists)) { if (/glow|glass|leaf/.test(k)) continue; for (const { m: m0 } of l) { const m = filled(k, m0); a.setFromMatrixColumn(m, 0); b.setFromMatrixColumn(m, 1); c.setFromMatrixColumn(m, 2); const y = m.elements[13], hy = (Math.abs(a.y) + Math.abs(b.y) + Math.abs(c.y)) / 2, lo = y - hy; if (lo < -.2 || lo > .85 || hy < .03 || Math.abs(m.elements[12]) > W / 2 + .3 || Math.abs(m.elements[14]) > D / 2 + .3) continue;
        const ax = [a, b, c].map(v => [Math.hypot(v.x, v.z), v.x, v.z]).sort((p, q) => q[0] - p[0]), w = ax[0][0], yaw = Math.atan2(-ax[0][2], ax[0][1]), d = Math.abs(ax[1][1] * Math.sin(yaw) + ax[1][2] * Math.cos(yaw)); if (w < .09 || d < .03 || w > 9) continue; L.push([m.elements[12], m.elements[14], w, d, yaw, Math.max(0, lo), w * d * Math.exp(-Math.max(0, lo) / .4)]); } }
    L.sort((p, q) => q[6] - p[6]); L.length = Math.min(L.length, low ? 160 : 520); if (!L.length) return; const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, vertexShader: 'varying vec2 vP; varying vec2 vH; varying vec2 vK; void main() { vH = vec2( length( instanceMatrix[0].xyz ), length( instanceMatrix[2].xyz ) ) * .5; vP = position.xz * 2. * vH; vK = instanceColor.rg; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1. ); }', fragmentShader: 'varying vec2 vP; varying vec2 vH; varying vec2 vK; void main() { vec2 q = abs( vP ) - vH + vK.g * 1.7; float d = length( max( q, 0. ) ) + min( max( q.x, q.y ), 0. ); gl_FragColor = vec4( 0., 0., 0., vK.r * ( 1. - smoothstep( -vK.g * .7, vK.g * 1.5, d ) ) ); }' });
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mt, L.length), cc = new THREE.Color(), E0 = new THREE.Euler(), Q0 = new THREE.Quaternion(), M0 = new THREE.Matrix4(); L.forEach(([x, z, w, d, yaw, lo], i) => { const sp = .05 + lo * .42 + Math.min(.12, Math.min(w, d) * .12); M0.compose(a.set(x, .009 + (i % 13) * .00012, z), Q0.setFromEuler(E0.set(0, yaw, 0)), b.set(w + sp * 3.4, 1, d + sp * 3.4)); im.setMatrixAt(i, M0); im.setColorAt(i, cc.setRGB(.52 * Math.exp(-lo / .55), sp, 0)); }); im.frustumCulled = false; im.renderOrder = 1; im.raycast = () => {}; group.add(im); };
  const build = () => { grounded();
    for (const [key, arr] of Object.entries(lists)) { const [mat, shape] = key.split('|'); if (!GEOS[shape]) { const p = prop(THREE, shape, low); if (p) GEOS[shape] = p; else Object.assign(GEOS, toyShapes(THREE, low)); } const im = new THREE.InstancedMesh(mat === 'pack' && shape === 'box' ? GEOS.crate : GEOS[shape], MATS[mat], arr.length);
      arr.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, o.c); }); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; if (mat === 'glass') im.renderOrder = 2; else if (mat !== 'glow') { im.receiveShadow = true; im.castShadow = !/shade|lantern|rug/.test(shape); } group.add(im); }
    sunny(); if (AIR) { AIR.build(W, D, H); ticks.push(t => AIR.tick(t)); starts.push(() => AIR.again()); }
    const glowT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    if (pools.length) { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolMat(THREE, glowT), pools.length);
      pools.forEach(([x, y, z, sx, sz, c, rx, ry], i) => { im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, 0, 'YXZ')), _s.set(sx, 1, sz))); im.setColorAt(i, c); }); im.frustumCulled = false; im.renderOrder = 1; group.add(im); }
    for (const [size, arr] of Object.entries(halos)) { if (!arr.length) continue; const geo = new THREE.BufferGeometry(), p = [], c = []; arr.forEach(([x, y, z, col]) => { p.push(x, y, z); c.push(col.r, col.g, col.b); });
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowT, size: { s: .16, m: .6, l: 1.6 }[size], vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pts.frustumCulled = false; pts.renderOrder = 3; group.add(pts); }
  };
  /* sound made on the spot: one context for the room, opened on the press that brings you in */
  let ac = null, out = null, open = false;   /* open: you are in the room */
  const audio = () => { if (!ac) { try { ac = (globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)())); out = ac.createGain();   /* one context for the whole lab: a browser only allows a handful, and running out is what made sound cut */ out.gain.value = open ? 1 : 0;   /* many rooms make their first sound once you are in: it must be heard (it was silent for the whole first visit) */ out.connect(ac.destination); } catch (_) { return null; } } return { ac, out }; };
  const update = (t, dt, hovered, ray, held) => {
    for (const f of ticks) f(t, dt, hovered, ray, held);
    for (const d of doors) { d.hover += ((hovered === d.leaf ? 1 : 0) - d.hover) * (1 - Math.pow(.002, dt)); d.open += (d.want - d.open) * (1 - Math.pow(.01, dt)); d.mat.color.setScalar(1 + d.hover * .7); d.tag.material.opacity = d.hover; d.tag.visible = d.hover > .02; d.piv.rotation.y = -d.open * 1.2; }
    if (mySeat && !adrift() && (seatClock += dt) > .25) { seatClock = 0; camera.getWorldPosition(_h); group.worldToLocal(_h); if (Math.hypot(_h.x - mySeat.x, _h.z - mySeat.z) > .6) { mySeat = null; standUp(); } }
  };
  let canvas = null;   /* something to paint on: there a finger draws, and does not turn the view */
  const api = ({ hud, start, margin = .5, extra = {} }) => Object.assign({
    drawsAt: ray => !!canvas && ray.intersectObject(canvas, false).length > 0,
    group, console: keys, update, seats,
    arm: async () => { open = true; if (ac && ac.state === 'suspended') ac.resume(); for (const f of starts) f(); if (out) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.linearRampToValueAtTime(1, ac.currentTime + 1); } },
    allOff: () => { open = false; for (const f of stops) f(); if (out) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.linearRampToValueAtTime(0, ac.currentTime + .3); } if (mySeat) { mySeat = null; standUp(); } },
    hud, start, floor: { w: W, d: D, margin },
  }, extra);
  /* a real radio stream for the room, chosen by its name (room-radio.js) */
  const st8 = { on: false }, radio = room => { st8.on = true; starts.push(() => roomRadio.start(room)); stops.push(() => roomRadio.stop()); };
  return { bulb, shaft, beam: (...a) => { if (AIR) AIR.beam(...a); }, lamp, filled, set canvas(m) { canvas = m; }, lists, cast, pools, get size() { return { W, D, H }; }, greenery, mirror, radio, guy, sitters, get sitting() { return mySeat; }, setAdrift: f => { adrift = f; },
    /* on your feet again, just in front of your seat */
    riseHere: () => { const st = mySeat; if (!st) return; sitAt({ x: st.x - Math.sin(st.yaw) * .95, z: st.z - Math.cos(st.yaw) * .95, yaw: st.yaw, drop: 0 }); mySeat = null; standUp(); }, get streamed() { return st8.on; }, THREE, group, camera, low, keys, ticks, starts, stops, rnd, pick, tex, plane, basic, lit, MATS, GEOS, ENV, put, at, world, frameNow: () => frame.clone(), pool, halo, shell, exitDoor, seat, seats, chair, bloom, build, audio, api, click, aniso };
}
