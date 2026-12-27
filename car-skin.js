/* ---------------------------------------------------------------------------
   WHAT A CAR IS MADE OF. Every vehicle is one shape with a colour on each
   corner (cars.js); from that colour this tells lacquer, glass, rubber and
   chrome apart, and gives each its own way with the light: lacquer with fine
   flakes under a clear coat, dark glass that mirrors the sky at a slant, dull
   rubber, bright metal. Low down there is road dust, or salt in winter.

     carSkin(material, { salt, flat })   flat: plain colours, not vertex ones
   --------------------------------------------------------------------------- */
import { FLAT } from './lean.js';
export function carSkin(m, { salt = false, dirt = 1 } = {}) { if (FLAT) return m; const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.envMapIntensity = 1; m.onBeforeCompile = function (sh, r) { was.call(this, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp; varying vec3 vCn; varying float vLac;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp = position; vCn = normal; vLac = step( 2.96, color.r + color.g + color.b );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vCp; varying vec3 vCn; varying float vLac; float ckR = .5, ckM = 0.;
      float ckH( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
      float ckN( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( ckH( i ), ckH( i + vec3( 1., 0., 0. ) ), f.x ), mix( ckH( i + vec3( 0., 1., 0. ) ), ckH( i + vec3( 1., 1., 0. ) ), f.x ), f.y ), mix( mix( ckH( i + vec3( 0., 0., 1. ) ), ckH( i + vec3( 1., 0., 1. ) ), f.x ), mix( ckH( i + vec3( 0., 1., 1. ) ), ckH( i + vec3( 1. ) ), f.x ), f.y ), f.z ); }`)
      .replace('#include <roughnessmap_fragment>', `{ vec3 c = diffuseColor.rgb; float mx = max( c.r, max( c.g, c.b ) ), mn = min( c.r, min( c.g, c.b ) ), lac = step( .5, vLac ), grey = 1. - smoothstep( .10, .2, ( mx - mn ) / max( mx, .001 ) );
        float glass = ( 1. - lac ) * smoothstep( 1.35, 1.6, c.b / max( c.r, .001 ) ) * ( 1. - smoothstep( .10, .16, mx ) ), rub = ( 1. - lac ) * ( 1. - glass ) * ( 1. - smoothstep( .045, .075, mx ) ), chrome = ( 1. - lac ) * grey * smoothstep( .40, .55, mn ) * ( 1. - smoothstep( .80, .84, mx ) );
        float body = 1. - glass - rub - chrome, d = length( vViewPosition ), flake = mix( .5, ckH( floor( vCp * 900. + .37 ) ), 1. - smoothstep( .0004, .0011, max( length( dFdx( vCp ) ), length( dFdy( vCp ) ) ) ) );   /* .37: a flat side (z .93, .98, 1.0) fell right on the edge of a flake, and flickered; finer than a dot, no flakes: they glittered */ ckR = glass * .035 + rub * .86 + chrome * .16 + body * .13; ckM = chrome; diffuseColor.rgb = mix( c, vec3( .012, .015, .018 ), glass ); diffuseColor.rgb *= 1. + body * lac * ( flake - .5 ) * .35 * ( 1. - smoothstep( 2., 9., d ) );
        if ( rub > .5 ) diffuseColor.rgb = c * ( .75 + .5 * ckN( vCp * 34. ) );
        float low = ( 1. - smoothstep( .28, ${salt ? '1.05' : '.75'}, vCp.y + ( ckN( vCp * 5.3 ) - .5 ) * .45 ) ), film = clamp( low * ( .45 + .55 * ckN( vCp * vec3( 3., 17., 3. ) ) ), 0., 1. ) * ${(salt ? .62 : .34).toFixed(2)} * ${dirt.toFixed(2)} * ( 1. - glass * .6 ); diffuseColor.rgb = mix( diffuseColor.rgb, ${salt ? 'vec3( .40, .39, .37 )' : 'vec3( .17, .145, .115 )'}, film ); ckR = mix( ckR, .85, min( 1., film * 1.8 ) ); ckM *= 1. - film;
        diffuseColor.rgb *= mix( 1., .35, smoothstep( -.2, -.9, vCn.y ) ); }
      float roughnessFactor = ckR;`).replace('#include <metalnessmap_fragment>', 'float metalnessFactor = ckM;'); }; m.customProgramCacheKey = () => key + 'car' + salt + dirt; return m; }
