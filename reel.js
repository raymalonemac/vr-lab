/* ---------------------------------------------------------------------------
   MORE REAL (Dec 27, 2026; tried out in the vrtest repo first). Relief, uneven shine, wear and the dark that
   gathers where things meet, for the downtown street.
     ?reel=0   the street as it was, to compare      ?reel=3   the full look on any device
   No picture is loaded for it, no shape changes, nothing is mirrored.
   REEL 0 off, 1 the old iPads (contact shade only), 1.5 Quest 2 (contact shade and stains: no relief, no shine), 2 phones, 3 full
   --------------------------------------------------------------------------- */
import { FLAT, THRIFT, HEADSET2 } from './lean.js';
const ask = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('reel') : null;
export const REEL = ask === '0' ? 0 : ask && +ask >= 1 && +ask <= 3 ? +ask : FLAT ? 1 : HEADSET2 ? 1.5 : THRIFT ? 2 : 3;
const FAR = REEL === 3 ? '10., 42.' : '6., 24.';
const v3 = a => { const l = Math.hypot(...a); return `vec3( ${a.map(v => (v / l).toFixed(4)).join(', ')} )`; };

/* ---- walls: they are painted, not lit, so the light on their relief is worked out here ---- */
export const WALL_HEAD = 'float reW = 0.;\n';
/* after the wall's own shader text: how high the stuff stands, from its photograph (the chip's own smaller copies far off, so nothing glitters) */
export const WALL_RELIEF = REEL < 2 ? '' : `
float reHt( float k, vec2 w ) { return k < 1.5 ? dot( layCourses( uBrickA, w / 1.28, 17. ).rgb, vec3( 1. ) ) : k < 2.5 ? dot( layCourses( uBrickB, w / .95, 12. ).rgb, vec3( 1. ) ) : dot( layFree( uRough, w / 2.7 ).rgb, vec3( .5 ) ); }
`;
export const wallLook = sun => !REEL ? '' : `
	{ float wy = max( 0., vShP.y ); float foot = 1. - .48 * exp( -wy / .55 ) - .16 * exp( -wy / 2.6 );
${REEL >= 2 ? `	  float rim = texture2D( map, vMapUv, 3.6 ).a; foot *= 1. - .34 * smoothstep( .79, .95, rim );
	  /* the relief is read from the photograph itself, a few millimetres to the side and above, never from one dot of the screen to the next: that is what glittered */
	  vec3 rx = dFdx( vShP ), ry = dFdy( vShP ), N = normalize( cross( rx, ry ) + 1e-12 ), V = cameraPosition - vShP; float di = length( V ); V /= di; if ( dot( N, V ) < 0. ) N = -N; N = normalize( floor( N * 48. + .5 ) );
	  float px = max( length( rx ), length( ry ) ), k = reW * ( 1. - smoothstep( ${FAR}, di ) ) * ( 1. - smoothstep( .006, .02, px ) );
	  vec3 A = abs( N.x ) > abs( N.z ) ? vec3( 0., 0., 1. ) : vec3( 1., 0., 0. ), P = N, S = ${v3(sun)}; float e = max( .006, px * 1.5 );
	  if ( k > .01 ) { vec2 q = vec2( abs( N.x ) > abs( N.z ) ? vShP.z + 40.7 : vShP.x, vShP.y ); float h0 = reHt( vKind, q ); vec2 g = vec2( reHt( vKind, q + vec2( e, 0. ) ) - h0, reHt( vKind, q + vec2( 0., e ) ) - h0 ) * .016 / e; g *= min( 1., .55 / max( .001, length( g ) ) ); P = normalize( N - k * ( A * g.x + vec3( 0., g.y, 0. ) ) ); }
	  vec2 w = vec2( abs( N.x ) > abs( N.z ) ? vShP.z + 40.7 : vShP.x, vShP.y );
	  float st = layN( vec2( w.x * 2.6, w.y * .11 ) ) * layN( w * .21 + 3.7 ), wear = 1. - .42 * smoothstep( .30, .62, st ); wear *= 1. + .10 * ( layN( w * .37 + 9. ) - .5 );
	  float rough = clamp( ( vKind > 4.5 && vKind < 5.5 ? .66 : .84 ) + .30 * ( layN( w * 1.3 + 5. ) - .5 ) , .45, 1. );
	  float lit = 1. + k * ( dot( P - N, S ) * 1.9 * shS * ( 1. - uNight ) + ( P.y - N.y ) * mix( .75, 1.5, uNight ) );
	  diffuseColor.rgb *= mix( 1., wear, reW ) * clamp( lit, .45, 1.5 );
	  diffuseColor.rgb += uWall * k * shS * ( 1. - uNight ) * ( 1. - rough ) * .30 * pow( max( 0., dot( normalize( V + S ), P ) ), mix( 26., 9., rough ) ) * vec3( 1., .95, .86 );` : REEL > 1 ? `	  foot *= 1. - .34 * smoothstep( .79, .95, texture2D( map, vMapUv, 3.6 ).a );
	  vec3 gn = cross( dFdx( vShP ), dFdy( vShP ) ); vec2 w = vec2( abs( gn.x ) > abs( gn.z ) ? vShP.z + 40.7 : vShP.x, vShP.y );
	  diffuseColor.rgb *= 1. - .42 * reW * smoothstep( .30, .62, layN( vec2( w.x * 2.6, w.y * .11 ) ) * layN( w * .21 + 3.7 ) );` : ''}
	  diffuseColor.rgb *= mix( 1., foot, vKind > .5 ? 1. : .6 ); }`;

/* ---- the ground: darker against the houses and in the gutter; the shine is not the same everywhere ---- */
export const groundShade = ({ RW, HALF, CX, CH }) => !REEL ? '' : `{ float az = abs( vGw.y ), dx = 99.; ${CX.map(c => `dx = min( dx, abs( vGw.x - ( ${c.toFixed(1)} ) ) );`).join(' ')}
	float inA = step( az, ${(HALF + .3).toFixed(2)} ) * step( ${(CH + 3.5).toFixed(2)}, dx ), inC = step( ${HALF.toFixed(2)}, az ) * step( dx, ${(CH + 3.8).toFixed(2)} );
	float wd = min( mix( 9., max( 0., ${HALF.toFixed(2)} - az ), inA ), mix( 9., max( 0., ${(CH + 3.5).toFixed(2)} - dx ), inC ) ), cd = mix( 9., abs( az - ${RW.toFixed(2)} ), inA );
	diffuseColor.rgb *= 1. - .55 * exp( -wd / .5 ) - .20 * exp( -wd / 2. ) * step( wd, 8. ) - .42 * exp( -cd / .16 ); }`;
export const groundShine = REEL < 2 ? '' : `{ float a = texture2D( uMacro, vGw / 61. ).r + texture2D( uMacro, vGw.yx / 17. + .37 ).r - 1.; roughnessFactor = clamp( roughnessFactor + a * .75, .38, 1. ); }`;

/* ---- posts, benches, boxes, doors: worn paint, dull and shiny patches, a fine relief. By where each point is: nothing repeats ---- */
export function worn(m, { bump = 1, wear = 1, shine = 1 } = {}) { if (REEL < 2) return m; const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { if (was) was.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRe;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n\tvRe = ( modelMatrix * instanceMatrix * vec4( position, 1. ) ).xyz;\n#else\n\tvRe = ( modelMatrix * vec4( position, 1. ) ).xyz;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRe; float reA = .5, reB = .5, reF = 0.;
float reQ( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float reN( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( reQ( i ), reQ( i + vec3( 1, 0, 0 ) ), f.x ), mix( reQ( i + vec3( 0, 1, 0 ) ), reQ( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( reQ( i + vec3( 0, 0, 1 ) ), reQ( i + vec3( 1, 0, 1 ) ), f.x ), mix( reQ( i + vec3( 0, 1, 1 ) ), reQ( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
	reA = reN( vRe * 3.1 ); { float f = max( length( dFdx( vRe ) ), length( dFdy( vRe ) ) ); reF = 1. - smoothstep( .010, .026, f ); } reB = reF > .01 ? mix( .5, reN( vRe * 19. + 4.3 ), reF ) : .5; reA = mix( reA, .5, smoothstep( .06, .16, length( fwidth( vRe ) ) ) ); diffuseColor.rgb *= 1. + ${(.20 * wear).toFixed(3)} * ( reA * .6 + reB * .4 - .5 ); diffuseColor.rgb *= 1. - .30 * exp( -max( 0., vRe.y ) / .22 );`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
	roughnessFactor = clamp( roughnessFactor + ${(.42 * shine).toFixed(3)} * ( reA * .65 + reB * .35 - .5 ), .08, 1. );`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	{ float h = reB * ${(.0035 * bump).toFixed(5)}, hx = dFdx( h ), hy = dFdy( h ); vec3 gx = dFdx( -vViewPosition ), gy = dFdy( -vViewPosition ), r1 = cross( gy, normal ), r2 = cross( normal, gx ); float dt = dot( gx, r1 ), k = reF * ( 1. - smoothstep( 5., 18., length( vViewPosition ) ) ); normal = normalize( abs( dt ) * normal - sign( dt ) * k * ( hx * r1 + hy * r2 ) + normal * 1e-9 ); }`); };
  m.customProgramCacheKey = () => key + '|worn' + [bump, wear, shine, REEL].join(); return m; }
