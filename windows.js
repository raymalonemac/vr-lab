/* ---------------------------------------------------------------------------
   THROUGH THE SHOP WINDOWS. Behind the glass of each front is the room that
   its door leads to: a photograph of that very room (town/salles.webp, taken
   from just inside its window), laid on the walls, floor and ceiling of a box,
   so that it shifts as you walk by, as a real room does. The pub is not among
   them, on purpose: children play here.

     SALLES[space] → its place in the sheet · punch(g, x, y, w, h): glass here
     salleU(THREE, renderer)  the uniforms · SALLE  the shader text
   --------------------------------------------------------------------------- */
import { PHONE, POCKET, once } from './lean.js';
import { LIGHT } from './photo-room.js';
import { SALLES, COLS, ROWS } from './town/salles.js';
export { SALLES };
export const punch = (g, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y, w, h); g.restore(); };
let U = null;
export const salleU = THREE => { if (U) return U; const c = document.createElement('canvas'); c.width = c.height = 2; const t = new THREE.Texture(c); U = { uSal: { value: t }, uSalOn: { value: 0 }, uSalNight: { value: 0 } }; if (LIGHT) return U;
  const i = new Image(); i.onload = () => { let im = i; const K = POCKET ? 3 : 2, W = Math.round(i.width / K), H = Math.round(i.height / K),   /* (Dec 2026: a third each way on a phone held in the hand: seven megabytes less on the chip) */ lay = j => { im.width = W; im.height = H; const g = im.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(j, 0, 0, W, H); }; if (PHONE) { im = document.createElement('canvas'); lay(i); } const n = new THREE.Texture(im); n.colorSpace = THREE.SRGBColorSpace; n.anisotropy = 4; n.needsUpdate = true; n.userData.keep = true; U.uSal.value = n; U.uSalOn.value = 1;
    /* on a phone the half-size copy is let go once the chip has it, and fetched again from the file if the chip ever loses it */
    if (PHONE) once(n, () => { const j = new Image(); j.onload = () => { lay(j); n.needsUpdate = true; }; j.src = i.src; }); }; i.src = new URL('./town/salles.webp', import.meta.url).href; return U; };
/* a: across the pane from the middle of the room, in metres (right as you look in), y: height, dir: the way you look in the same frame (z into the room) */
export const SALLE = `uniform sampler2D uSal; uniform float uSalOn, uSalNight;
vec3 salle( float cell, vec2 p, vec3 d, vec3 box ) { p.x = clamp( p.x, -box.x + .02, box.x - .02 ); d.z = max( d.z, .02 ); vec3 s = vec3( d.x >= 0. ? box.x : -box.x, d.y >= 0. ? box.y : 0., box.z ), t3 = ( s - vec3( p, 0. ) ) / ( d + vec3( 1e-5, 1e-5, 0. ) ); float t = min( t3.z, min( t3.x, t3.y ) ); vec3 q = vec3( p, 0. ) + d * t - vec3( 0., 1.6, -.1 );
  vec2 uv = q.xy / max( q.z, .2 ) / vec2( 1.43, .894 ) * .5 + .5; float off = max( max( -uv.x, uv.x - 1. ), max( -uv.y, uv.y - 1. ) ); uv = clamp( uv, .006, .994 ); float c = mod( cell, ${COLS}. ), r = floor( cell / ${COLS}. ); vec2 sz = vec2( 1. / ${COLS}., 1. / ${ROWS}. ); vec2 at = ( vec2( c, ${ROWS - 1}. - r ) + uv ) * sz, gx = dFdx( p ) * .25 * sz, gy = dFdy( p ) * .25 * sz;
  vec3 col = textureGrad( uSal, at, vec2( gx.x, gx.y ), vec2( gy.x, gy.y ) ).rgb; col *= 1. - .6 * smoothstep( .0, .5, off ); col *= mix( 1.25, 1.7, uSalNight );
  float fr = pow( 1. - clamp( d.z, 0., 1. ), 3. ); vec3 sky = mix( vec3( .34, .42, .52 ) * ( .5 + .5 * smoothstep( -.3, .5, -d.y ) ), vec3( .02, .025, .04 ), uSalNight ); return mix( col, sky, .07 + .62 * fr ); }
/* the frame of a flat wall, from its place in the world and its picture's own coordinates */
void salleFrame( vec3 p, vec2 uv, out vec3 right, out vec3 inn ) { vec3 a = dFdx( p ), b = dFdy( p ); vec2 u = dFdx( uv ), v = dFdy( uv ); right = normalize( ( a * v.y - b * u.y ) * sign( u.x * v.y - v.x * u.y ) ); right.y = 0.; right = normalize( right ); inn = cross( vec3( 0., 1., 0. ), right ); }
`;
