/* ---------------------------------------------------------------------------
   ROOMS MADE OF REAL THINGS. Floors of photographed wood, stone and tile,
   plastered walls, the corners of a room darker than its middle, and wood
   that has a grain. Laid so that nothing repeats (photo-lay.js).

     realFloor(THREE, { kind, c1, c2, per, ENV, aniso })   wood · tile · check · marble
     plaster(THREE, material, w, h)    a wall or a ceiling gets its grain, and its corners their shade
     grain(THREE, shader)              for soft.js: every brown thing is wood, the rest is never quite smooth
   --------------------------------------------------------------------------- */
import { FLAT } from './lean.js';
import { photo } from './photo.js';
import { LAY } from './photo-lay.js';
const pics = new WeakMap(), pic = (THREE, n, o) => { let m = pics.get(THREE); if (!m) pics.set(THREE, m = {}); return m[n] ??= photo(THREE, n, o); };
export const LIGHT = FLAT || typeof navigator !== 'undefined' && (/Quest 2\b/.test(navigator.userAgent) || /quality=low/.test(location.search));
const MEAN = { wood: 'vec3( .236, .120, .048 )', marble: 'vec3( .426, .434, .479 )', concrete: 'vec3( .113, .124, .132 )' };
/* how dark it gets toward the edge of a surface: light reaches a corner badly */
const EDGE = 'varying vec2 vEd; varying vec2 vEh; float edgeShade() { vec2 d = vEh - abs( vEd ); return ( 1. - .30 * exp( -d.x / .28 ) ) * ( 1. - .30 * exp( -d.y / .28 ) ) * ( 1. - .10 * exp( -min( d.x, d.y ) / 1.1 ) ); }\n';
const edgeV = (sh, w, h) => { sh.uniforms.uEh = { value: [w / 2, h / 2] }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vEd; varying vec2 vEh; varying vec3 vRw; uniform vec2 uEh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEd = position.xy; vEh = uEh; vRw = ( modelMatrix * vec4( position, 1. ) ).xyz;'); };
export function realFloor(THREE, { kind = 'wood', c1 = '#888', c2 = '#222', per = 2, w = 10, d = 10, ENV = null, aniso = 4 }) {
  const name = kind === 'wood' ? 'wood' : kind === 'tile' ? 'concrete' : 'marble', map = pic(THREE, name, { aniso }), nrm = kind === 'wood' ? pic(THREE, 'wood-n', { aniso, srgb: false }) : null;
  const gloss = { wood: .42, tile: .38, check: .16, marble: .14 }[kind], m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: gloss, envMap: ENV, envMapIntensity: kind === 'wood' ? .55 : .8 }), A = new THREE.Color(c1), B = new THREE.Color(), rg = /rgba?\(([^)]+)\)/.exec(c2); if (rg) { const v = rg[1].split(',').map(Number), k = v[3] ?? 1; B.setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace); B.lerp(A, 1 - k); } else B.set(c2);
  const cell = kind === 'marble' ? per : per / 2;
  m.onBeforeCompile = sh => { edgeV(sh, w, d); Object.assign(sh.uniforms, { uPic: { value: map }, uPn: { value: nrm }, uA: { value: A }, uB: { value: B } });
    const HEAD = `#include <common>\nvarying vec3 vRw; uniform sampler2D uPic, uPn; uniform vec3 uA, uB; vec3 fN = vec3( 0. ); float fR = 0.;\n${LAY}${EDGE}`;
    const body = kind === 'wood' ? `{ vec2 uv = vRw.xz / vec2( 3.6, 2.2 ); vec3 q = layCells( uPic, uv, vec2( 4., 16. ), 1. ).rgb / ${MEAN.wood}; float l = dot( q, vec3( .3, .5, .2 ) ); vec3 t = mix( vec3( l ), q, .5 ); diffuseColor.rgb = uA * 1.05 * ( .12 + .88 * t )${FLAT ? ' * ( .88 + .24 * layH( floor( uv * vec2( 4., 16. ) + vec2( layH( vec2( floor( uv.y * 16. ), 17. ) ) * 7., 0. ) ) ) )' : ''}; vec3 n = layCells( uPn, uv, vec2( 4., 16. ), 1. ).rgb * 2. - 1.; fN = vec3( n.x, 0., -n.y ) * .55; fR = ( 1. - l ) * .14; }`
      : `{ vec2 p = ( vRw.xz + ${(cell / 2).toFixed(3)} ) / ${cell.toFixed(3)}, id = floor( p ), f = p - id; vec2 e = min( f, 1. - f ) * ${cell.toFixed(3)}; float a = fwidth( vRw.x ) + fwidth( vRw.z ), dd = min( e.x, e.y ), gr = ( 1. - smoothstep( .0022, .0034 + a * .7, dd ) ) * min( 1., .010 / a );
         vec2 h = layH2( id + 7. ), uv = ( h.x < .5 ? f : f.yx ) * ${(cell / (kind === 'tile' ? 2.4 : 1.9)).toFixed(3)} + h * 13.; vec2 dx = dFdx( vRw.xz ) * ${(1 / (kind === 'tile' ? 2.4 : 1.9)).toFixed(3)}, dy = dFdy( vRw.xz ) * ${(1 / (kind === 'tile' ? 2.4 : 1.9)).toFixed(3)};
         vec3 q = textureGrad( uPic, uv, dx, dy ).rgb / ${MEAN[name]}; float l = dot( q, vec3( .333 ) ); vec3 base = ${kind === 'check' ? 'mod( id.x + id.y, 2. ) > .5 ? uB : uA' : 'uA'}; base *= .95 + .10 * layH( id + 2. );
         diffuseColor.rgb = base * mix( 1., l, ${kind === 'tile' ? '.45' : kind === 'check' ? '.6' : '.85'} )${kind === 'marble' ? '; diffuseColor.rgb = mix( diffuseColor.rgb, uB, clamp( 1. - l, 0., 1. ) * .5 )' : ''}; vec3 gc = ${kind === 'tile' ? 'uB * .8' : 'mix( uA, uB, .5 ) * .35'}; diffuseColor.rgb = mix( diffuseColor.rgb, gc, gr ); fR = gr * .6 + ( 1. - l ) * .1;
         vec2 s = sign( .5 - f ); vec2 bev = ( 1. - smoothstep( .002, .009 + a, e ) ) * min( 1., .012 / a ); fN = vec3( -s.x * bev.x, 0., -s.y * bev.y ) * .5; }`;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', HEAD).replace('#include <map_fragment>', body + '\ndiffuseColor.rgb *= .95 + .1 * layM( vRw.xz / 2.3 ); diffuseColor.rgb *= edgeShade();').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp( roughnessFactor + fR + .10 * ( layM( vRw.xz * 1.3 + 4. ) - .5 ), .05, 1. );').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( normal + ( viewMatrix * vec4( fN, 0. ) ).xyz );'); };
  m.customProgramCacheKey = () => 'floor' + kind + cell; m.userData.real = 1; return m; }
/* a wall, its own drawing kept: fine trowelled relief, uneven tone, shaded corners */
export function plaster(THREE, m, w, h, ENV = null) { if (FLAT || !m || !m.isMeshStandardMaterial || m.userData.real || m.transparent) return m; m = m.clone(); m.userData.real = 1; if (ENV && !m.envMap) { m.envMap = ENV; m.envMapIntensity = .6; } const was = m.onBeforeCompile, pn = pic(THREE, 'plaster-n', { aniso: 4, srgb: false });
  m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); edgeV(sh, w, h); sh.uniforms.uPn = { value: pn };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRw; uniform sampler2D uPn;\n${LAY}${EDGE}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= ( .93 + .14 * layM( vEd / 1.7 + vRw.xy ) ) * edgeShade();').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 q = layFree( uPn, vEd / 1.6 ).rgb * 2. - 1.; vec3 T = normalize( dFdx( -vViewPosition ) * dFdy( vEd.y ) - dFdy( -vViewPosition ) * dFdx( vEd.y ) ); T *= sign( dFdx( vEd.x ) * dFdy( vEd.y ) - dFdy( vEd.x ) * dFdx( vEd.y ) ); vec3 Bt = cross( normal, T ); normal = normalize( normal + ( T * q.x + Bt * q.y ) * .5 ); }`); };
  m.customProgramCacheKey = () => 'plaster'; return m; }
/* props (soft.js). vMp: the place on the thing itself, in metres, its longest side along x */
export const GRAIN_V = ['varying vec3 vMp; varying vec3 vMn; varying float vBig;', `{ vec3 gs = softSize(), gp = transformed * gs, gn = objectNormal / max( gs, vec3( 1e-5 ) ); if ( gs.y > gs.x && gs.y >= gs.z ) { gp = gp.yxz; gn = gn.yxz; gs = gs.yxz; } else if ( gs.z > gs.x ) { gp = gp.zyx; gn = gn.zyx; gs = gs.zyx; } vBig = gs.x; vMn = abs( normalize( gn ) );
#ifdef USE_INSTANCING
 gp += fract( instanceMatrix[3].xyz * 7.13 ) * 5.;
#endif
 vMp = gp; }`];
export const GRAIN_F = ['varying vec3 vMp; varying vec3 vMn; varying float vBig; uniform sampler2D uGrain;', `{ vec2 gu = vMn.y > max( vMn.x, vMn.z ) ? vMp.xz : vMn.z > vMn.x ? vMp.xy : vMp.zy * vec2( 1., 1. ); vec3 gc = diffuseColor.rgb; float mx = max( gc.r, max( gc.g, gc.b ) ), mn = min( gc.r, min( gc.g, gc.b ) ), sat = ( mx - mn ) / max( mx, 1e-4 ), hu = ( gc.g - gc.b ) / max( mx - mn, 1e-4 );
 float wd = step( gc.g, gc.r ) * step( gc.b, gc.g + .002 ) * smoothstep( .10, .22, hu ) * ( 1. - smoothstep( .62, .78, hu ) ) * smoothstep( .35, .55, sat ) * ( 1. - smoothstep( .32, .5, mx ) ) * smoothstep( .22, .5, vBig );
 float g1 = texture2D( uGrain, gu * vec2( .55, 1.5 ) ).r * 2. - 1., g2 = texture2D( uGrain, gu.yx * vec2( 1.9, 2.3 ) + .37 ).r * 2. - 1.; diffuseColor.rgb *= 1. + wd * g1 * .62 + ( 1. - wd ) * g2 * .07; grR = wd * g1 * -.12 + ( 1. - wd ) * g2 * .06;
#ifdef WEAVE
 { vec2 wv = gu * 190.; float fa = 1. - smoothstep( .25, 1.1, max( fwidth( wv.x ), fwidth( wv.y ) ) ), th = sin( wv.x * 3.1416 ) * sin( wv.y * 3.1416 ); diffuseColor.rgb = gc * ( .90 + g2 * .16 + g1 * .10 ) * ( 1. + th * .28 * fa ); grR = 0.; }
#endif
 }`];
export const grainT = THREE => pic(THREE, 'grain', { srgb: false, max: 512 });
