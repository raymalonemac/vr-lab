/* ---------------------------------------------------------------------------
   TURNING LAMPS THAT LIGHT THE TOWN. The fronts of the houses are painted with
   their light already in them, so an ordinary lamp does nothing to them. This
   adds three small lamps to the shading of every built-in material, before the
   first picture is drawn: two that turn, red on one side and blue on the other
   (the fire engines, the police), and one that only glows (a fire). When none
   is lit it costs one test.
     BEACON.set(i, x, y, z, strength, angle)   i 0, 1: a turning lamp (world)
     BEACON.glow(x, y, z, strength)            the fire
   --------------------------------------------------------------------------- */
import * as THREE from './lib/three.module.js';
const A = new Float32Array(12), box = { value: A };   /* shared by every material: a typed array is handed on, not copied */
const C = THREE.ShaderChunk; C.common += '\nvarying highp vec3 vBcn;\n';
C.project_vertex = C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', 'vBcn = ( modelMatrix * mvPosition ).xyz;\nmvPosition = modelViewMatrix * mvPosition;');
C.opaque_fragment = `#ifdef BCN_ON
if ( uBcn[0].w + uBcn[1].w + uBcn[2].w > 0. ) { vec3 bn = normalize( cross( dFdx( vBcn ), dFdy( vBcn ) ) ), bs = vec3( 0. ), bv = normalize( cameraPosition - vBcn ); if ( dot( bn, bv ) < 0. ) bn = -bn; float base = .10 + .9 * max( max( diffuseColor.r, diffuseColor.g ), diffuseColor.b );
 for ( int i = 0; i < 3; i ++ ) { vec3 L = uBcn[i].xyz - vBcn; float pw = fract( uBcn[i].w ) * 10., ang = floor( uBcn[i].w ) * .01, d = length( L ); if ( pw <= 0. || d > 60. ) continue; L /= d; float f = pw / ( 1. + d * d * .012 ) * smoothstep( 60., 30., d ); float nl = .25 + .75 * max( 0., dot( bn, L ) ); float sp = pow( max( 0., dot( reflect( -bv, bn ), L ) ), 40. );
  if ( i == 2 ) { bs += vec3( 1., .42, .10 ) * f * ( nl * base * 8. / ( 8. + d * d * .6 ) ); continue; } float a = atan( -L.z, -L.x ) - ang, r = pow( .5 + .5 * cos( a ), 7. ) + .10, b = pow( .5 - .5 * cos( a ), 7. ) + .10; bs += ( vec3( 1., .06, .03 ) * r + vec3( .05, .16, 1. ) * b ) * f * ( nl * base + sp * 1.6 ); }
 outgoingLight += bs; }
#endif
` + C.opaque_fragment;
C.common += '#ifdef BCN_ON\nuniform highp vec4 uBcn[3];\n#endif\n';
for (const k of ['basic', 'lambert', 'standard', 'physical', 'phong']) { const S = THREE.ShaderLib[k]; S.uniforms.uBcn = box; S.fragmentShader = '#define BCN_ON\n' + S.fragmentShader; }
const pack = (p, a) => p <= 0 ? 0 : Math.floor((((a % 6.2832) + 6.2832) % 6.2832) * 100) + Math.min(.0999, p * .1) * 1;
export const BEACON = { set(i, x, y, z, p, a = 0) { A[i * 4] = x; A[i * 4 + 1] = y; A[i * 4 + 2] = z; A[i * 4 + 3] = pack(p, a); }, glow(x, y, z, p) { this.set(2, x, y, z, p, 0); }, off() { A[3] = A[7] = A[11] = 0; }, A };
