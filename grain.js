/* ---------------------------------------------------------------------------
   GRAIN (Dec 2026). The small things of the countryside are built of plain
   coloured shapes; from a step away they looked like painted card. This gives
   any vertex-coloured material a surface: blotches a hand wide, a finer
   mottle, a grit, worked out from where each point is (so nothing is loaded
   and nothing repeats), and the same pattern pressed into the light as relief.
     grainy(material, { bump })     bump 0 on the lightest devices
   --------------------------------------------------------------------------- */
export function grainy(m, { bump = 1 } = {}) { m.userData.plainShape = true;   /* (bubble.js) the grain moves no corner: the shape can be drawn as distance alone */ const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { if (was) was(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvGp = ( instanceMatrix * vec4( position, 1. ) ).xyz;\n#else\nvGp = position;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGp;
float gH( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float gN( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( gH( i ), gH( i + vec3( 1, 0, 0 ) ), f.x ), mix( gH( i + vec3( 0, 1, 0 ) ), gH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( gH( i + vec3( 0, 0, 1 ) ), gH( i + vec3( 1, 0, 1 ) ), f.x ), mix( gH( i + vec3( 0, 1, 1 ) ), gH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float gSurf( vec3 p ) { return gN( p * 2.3 ) * .45 + gN( p * 9. + 3.1 ) * .32 + gN( p * 34. + 7.7 ) * .23; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 { float gs = gSurf( vGp ), streak = gN( vec3( vGp.x * 3., vGp.y * 22., vGp.z * 3. ) ); diffuseColor.rgb *= .70 + .46 * gs + .14 * ( streak - .5 ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.06, 1., .9 ), gN( vGp * .7 ) ); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 ${bump > 0 ? `{ float gh = gSurf( vGp ) * ${(0.035 * bump).toFixed(4)}; vec3 gdx = dFdx( -vViewPosition ), gdy = dFdy( -vViewPosition ); float hx = dFdx( gh ), hy = dFdy( gh ); vec3 r1 = cross( gdy, normal ), r2 = cross( normal, gdx ); float det = dot( gdx, r1 ); normal = normalize( abs( det ) * normal - sign( det ) * ( hx * r1 + hy * r2 ) ); }` : ''}`); };
  m.customProgramCacheKey = () => key + '|grain' + bump; return m; }
