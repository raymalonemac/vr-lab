import { FLAT } from './lean.js';
/* ---------------------------------------------------------------------------
   NOTHING REPEATS, NOTHING IS STITCHED. A photograph of a wall or a floor is
   only a metre or two wide; laid side by side, the eye finds the pattern at
   once. Here are the ways of laying one that leave no trace of it:

     free     grain without order (asphalt, plaster, grass, snow): two looks at
              the picture, wandering from place to place, blended where they agree
     cells    anything made of pieces (slabs, boards): every piece is a piece of
              the photograph picked at random, joint and all
     courses  brick: every course slides by its own amount

   The shader text only; photo.js has the pictures.
   --------------------------------------------------------------------------- */
const LAYS = `
float layH( vec2 p ) { p = fract( p * vec2( .1031, .1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
vec2 layH2( vec2 p ) { return vec2( layH( p ), layH( p + 71.7 ) ); }
float layN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( layH( i ), layH( i + vec2( 1., 0. ) ), f.x ), mix( layH( i + vec2( 0., 1. ) ), layH( i + 1. ), f.x ), f.y ); }
float layM( vec2 p ) { return layN( p ) * .55 + layN( p * 2.7 + 9.1 ) * .3 + layN( p * 7.3 + 3.7 ) * .15; }
vec4 layFree( sampler2D t, vec2 uv ) { float k = layN( uv * .83 ) * .7 + layN( uv * 2.1 + 5.3 ) * .3, l = k * 9., i = floor( l ), f = l - i; vec2 dx = dFdx( uv ), dy = dFdy( uv ), oa = layH2( vec2( i, 3. ) ), ob = layH2( vec2( i + 1., 3. ) );
  vec4 a = textureGrad( t, uv + oa, dx, dy ), b = textureGrad( t, uv + ob, dx, dy ); return mix( a, b, smoothstep( .2, .8, f - .12 * dot( a.rgb - b.rgb, vec3( 1. ) ) ) ); }
/* n: pieces across and down the picture; st: how far each row slides (0 for a grid) */
vec4 layCells( sampler2D t, vec2 uv, vec2 n, float st ) { vec2 dx = dFdx( uv ), dy = dFdy( uv ), q = uv * n; q.x += st * layH( vec2( floor( q.y ), 17. ) ) * 7.; vec2 c = floor( q ), f = q - c, r = floor( layH2( c ) * n ); return textureGrad( t, ( r + f ) / n, dx, dy ); }
/* the inside of a paving slab only: the joints are drawn, so that they run straight from one end of the street to the other */
vec4 laySlabs( sampler2D t, vec2 uv, float n ) { vec2 dx = dFdx( uv ), dy = dFdy( uv ), q = uv * n, c = floor( q ), r = floor( layH2( c ) * n ); return textureGrad( t, ( r + .07 + .87 * ( q - c ) ) / n, dx * .87, dy * .87 ); }
vec4 layCourses( sampler2D t, vec2 uv, float n ) { vec2 dx = dFdx( uv ), dy = dFdy( uv ); float q = uv.y * n, c = floor( q ), r = floor( layH( vec2( c, 5. ) ) * n ); return textureGrad( t, vec2( uv.x + layH( vec2( c, 29. ) ) * 7., ( r + q - c ) / n ), dx, dy ); }
`;
/* the plain version: a colour has no grain to hide, so nothing is looked up twice and no noise is worked out */
const LAY0 = `
float layH( vec2 p ) { p = fract( p * vec2( .1031, .1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
vec2 layH2( vec2 p ) { return vec2( layH( p ), layH( p + 71.7 ) ); }
float layN( vec2 p ) { return .5; }
float layM( vec2 p ) { return .5; }
vec4 layFree( sampler2D t, vec2 uv ) { return texture2D( t, vec2( .5 ) ); }
vec4 layCells( sampler2D t, vec2 uv, vec2 n, float st ) { return texture2D( t, vec2( .5 ) ); }
vec4 laySlabs( sampler2D t, vec2 uv, float n ) { return texture2D( t, vec2( .5 ) ); }
vec4 layCourses( sampler2D t, vec2 uv, float n ) { return texture2D( t, vec2( .5 ) ); }
`;
export const LAY = FLAT ? LAY0 : LAYS;
/* make a standard material's own pictures lie that way: how = 'layFree( T, UV )' … */
export const relay = (THREE, sh, how) => { if (FLAT) how = 'texture2D( T, UV )'; const fn = (t, uv) => how.replace('T', t).replace('UV', uv), C = THREE.ShaderChunk;
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LAY).replace('#include <map_fragment>', C.map_fragment.replace('texture2D( map, vMapUv )', fn('map', 'vMapUv')) + '\n//mapped').replace('#include <normal_fragment_maps>', C.normal_fragment_maps.replace(/texture2D\( normalMap, vNormalMapUv \)/g, fn('normalMap', 'vNormalMapUv')) + '\n//bumped'); };
/* the face of a wall, by where it is in the world: k = 1 brick, 2 old brick, 3 stone blocks, 4 concrete, 5 plaster, 6 small blocks */
const WALLS = `uniform sampler2D uBrickA, uBrickB, uRough;
vec3 wallFace( float k, vec3 p, vec3 base ) { vec3 gn = cross( dFdx( p ), dFdy( p ) ); vec2 w = vec2( abs( gn.x ) > abs( gn.z ) ? p.z + 40.7 : p.x, p.y ); float m = .80 + .40 * layM( w / 7.3 ); m *= .93 + .14 * layN( vec2( w.x * 1.7, w.y * .16 ) ); vec3 c = vec3( 1. );
  if ( k < 2.5 ) { c = k < 1.5 ? layCourses( uBrickA, w / 1.28, 17. ).rgb : layCourses( uBrickB, w / .95, 12. ).rgb; float mo = smoothstep( .035, .10, c.b - c.r * .93 ) * smoothstep( .10, .25, c.g ), g = dot( c, vec3( .333 ) ); c = mix( vec3( g ), c, .55 );   /* the mortar keeps its own grey */
    return mix( base * min( c * 3.9, vec3( 1.9 ) ), vec3( .62, .60, .56 ) * ( .35 + g * 1.5 ) * ( .55 + .45 * dot( base, vec3( .6 ) ) ), mo * .8 ) * m; }
  else { vec3 r = layFree( uRough, w / 2.7 ).rgb; c = vec3( mix( 1., dot( r, vec3( .333 ) ) * 2.6, k < 3.5 ? .55 : k < 4.5 ? .75 : .35 ) );
    vec2 b = k < 3.5 ? vec2( 1.02, .42 ) : k > 5.5 ? vec2( .46, .30 ) : vec2( 0. ); if ( b.x > 0. ) { float row = floor( w.y / b.y ); vec2 q = vec2( w.x / b.x + ( k < 3.5 ? layH( vec2( row, 3. ) ) : mod( row, 2. ) * .5 ), w.y / b.y ), id = floor( q ), f = fract( q ); vec2 e = min( f, 1. - f ) * b; float d = min( e.x, e.y ), a = max( fwidth( w.x ), fwidth( w.y ) ); c *= .93 + .14 * layH( id + 3. ); c *= 1. - .42 * ( 1. - smoothstep( .004, .010 + a, d ) ) * min( 1., .014 / a ); c *= 1. + .10 * ( 1. - smoothstep( .01, .03, b.y * ( 1. - f.y ) ) ) * min( 1., .02 / a ); } }
  return base * c * m; }
`;

/* plain: the colour of the house, a shade off from one kind of stuff to the next */
export const WALL = FLAT ? `uniform sampler2D uBrickA, uBrickB, uRough;
vec3 wallFace( float k, vec3 p, vec3 base ) { return base * ( k < 2.5 ? vec3( 1.06, .99, .95 ) : vec3( 1.02 ) ); }
` : WALLS;

/* a ribbon or patch of ground in a photographed stuff, laid by where it is in the world; its edge (uv.x 0 and 1) crumbles into what is beside it.
   tex: the picture; mean: its average, so that 'tint' is the colour you get */
export const groundStuff = (THREE, m, tex, { per = 1.7, mean = [.25, .25, .25], tint = '#b0a48c', edge = .16, bump = 1.2 } = {}) => { if (FLAT) { m.map = null; m.color.set(tint); return m; } const was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.uniforms.uGs = { value: tex }; sh.uniforms.uGt = { value: new THREE.Color(tint) };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp; varying float vGe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp = ( modelMatrix * vec4( position, 1. ) ).xyz; vGe = uv.x;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGp; varying float vGe; uniform sampler2D uGs; uniform vec3 uGt;\n${LAY}`).replace('#include <map_fragment>', `vec3 gq = layFree( uGs, vGp.xz / ${per.toFixed(2)} ).rgb / vec3( ${mean.join(', ')} ); float gl = dot( gq, vec3( .3, .5, .2 ) ); diffuseColor.rgb = uGt * mix( vec3( 1. ), gq, .9 ) * ( .84 + .3 * layM( vGp.xz / 3.1 ) ); ${edge ? `diffuseColor.a = smoothstep( 0., ${edge.toFixed(3)}, min( vGe, 1. - vGe ) + ( gl - 1. ) * .06 + ( layM( vGp.xz * 2.1 ) - .5 ) * .10 ); if ( diffuseColor.a < .02 ) discard;` : ''}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float k = 1. - smoothstep( 5., 30., length( vViewPosition ) ); normal = normalize( normal - vec3( dFdx( gl ), dFdy( gl ), 0. ) * ${bump.toFixed(2)} * k ); }`); }; m.customProgramCacheKey = () => 'gs' + per + edge; m.map = null; if (edge) { m.transparent = true; m.depthWrite = false; } return m; };
