/* ---------------------------------------------------------------------------
   THINGS FROM HOME, in Pluuume's room: the knitted dog by the hearth, the
   Christmas bear hung on the door, the painting in its wooden frame. The two
   soft ones were sculpted from photographs (beasts/family.bin.gz); the wool
   and the plush are drawn by their material.

     familyThings(THREE, { env, lite }).then(F => F.dog, F.bear, F.painting)
   --------------------------------------------------------------------------- */
import { bag } from './mesh-bag.js';
import { lighter } from './lighter.js';
export async function familyThings(THREE, { env = null, lite = false } = {}) {
  const r = await fetch(new URL('./beasts/family.bin.gz', import.meta.url).href), buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new Uint32Array(buf, 0, 1)[0], M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const take = (T, k) => { const a = new T(buf, o, k); o += a.byteLength; o += (4 - o % 4) % 4; return a; };
  const geo = {}; for (const m of M) { const P = take(Int16Array, m.v * 4), pos = new Float32Array(m.v * 3); for (let i = 0; i < m.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = P[i * 4 + k] / 32767; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(take(Int8Array, m.v * 4), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(take(Uint8Array, m.v * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, m.n), 1)); geo[m.name] = lighter(THREE, g, 1, 9000); }
  const std = o => new THREE.MeshStandardMaterial({ envMap: env, envMapIntensity: .4, ...o }), P = Math.PI;
  const soft = kind => { const m = std({ vertexColors: true, roughness: .97 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vOn = normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO, vOn; float h2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5 ); }
        float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h2( i ), h2( i + vec2( 1., 0. ) ), f.x ), mix( h2( i + vec2( 0., 1. ) ), h2( i + 1. ), f.x ), f.y ); }
        /* stitches: little slanted strands, each row leaning the other way; x: light or dark yarn, y: how far it stands out */
        vec2 knit( vec2 p ) { p *= vec2( 210., 210. ); float c = floor( p.x ), s = mod( c, 2. ) * 2. - 1.; vec2 q = vec2( fract( p.x ) - .5, p.y * .62 + s * ( fract( p.x ) - .5 ) * .9 ); float rw = floor( q.y ), y = fract( q.y ) - .5; float w = h2( vec2( c, rw ) ) * .65 + n2( vec2( c, rw ) * .19 ) * .35; return vec2( w, ( 1. - smoothstep( .22, .5, abs( y ) ) ) * ( 1. - smoothstep( .3, .5, abs( q.x ) ) ) ); }
        float fur( vec2 p ) { return n2( p * vec2( 420., 60. ) ) * .5 + n2( p * vec2( 190., 34. ) + 7. ) * .3 + n2( p * 22. ) * .2; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 a = abs( vOn ); a = pow( a, vec3( 6. ) ); a /= a.x + a.y + a.z; float fade = 1. - smoothstep( .7, 3., length( vViewPosition ) );
        ${kind === 'knit' ? 'if ( diffuseColor.r > .1 ) { vec2 k = knit( vO.zy ) * a.x + knit( vO.xz ) * a.y + knit( vO.xy ) * a.z; vec3 y = mix( vec3( .095, .105, .12 ), vec3( .46, .45, .41 ), smoothstep( .25, .65, k.x ) ); diffuseColor.rgb = mix( vec3( .27, .275, .265 ), y * ( .62 + .5 * k.y ), .25 + .6 * fade ); } else diffuseColor.rgb *= .8 + .4 * h2( floor( vO.xy * 900. ) );'
          : 'float f = fur( vO.zy ) * a.x + fur( vO.xz ) * a.y + fur( vO.xy ) * a.z; float white = smoothstep( .5, .8, min( diffuseColor.g, diffuseColor.b ) ); diffuseColor.rgb *= mix( .26 + .86 * f, .62 + .24 * f, white ); float rim = pow( 1. - abs( dot( normalize( vViewPosition ), normalize( vNormal ) ) ), 2.4 ); diffuseColor.rgb += diffuseColor.rgb * rim * .6 + rim * .015;'} }`); };
    m.customProgramCacheKey = () => 'soft-toy-' + kind; return m; };
  /* the dog: grey and cream yarn, a black leather collar */
  const dog = new THREE.Group(); { const m = new THREE.Mesh(geo.dog, soft('knit')); dog.add(m); const c = new THREE.Mesh(new THREE.TorusGeometry(.0745, .0095, 10, 44), std({ color: 0x101114, roughness: .38, envMapIntensity: .9 })); c.position.set(0, .252, .068); c.rotation.x = P / 2 - .42; c.scale.set(1.07, 1.07, 1.9); dog.add(c); }
  /* the bear: plush, red dungarees, green slippers, a tartan bow, holly on his cap, hung by a ribbon */
  const bear = new THREE.Group(); { bear.add(new THREE.Mesh(geo.bear, soft('plush'))); const b = bag(THREE, lite);
    for (const e of [-1, 1]) { b.add('eye', b.ball(.0175, 20), '#c9711c', e * .048, .535, .077, 0, 0, 0, [1, 1, .5]); b.add('eye', b.ball(.0145, 20), '#0a0b0e', e * .048, .535, .082, 0, 0, 0, [1, 1, .6]); b.add('felt', b.cyl(.0235, .008, 22), '#0f4a36', e * .075, .262, .085, P / 2 - .1); b.add('tartan', b.rbox(.085, .058, .016, .012), '#ffffff', e * .046, .376, .085, 0, 0, e * .28); } b.add('tartan', b.ball(.016, 14), '#ffffff', 0, .378, .094);
    for (const [x, y, rz, c] of [[.038, .632, .5, '#0f5a3c'], [.068, .622, -.35, '#5fb04a']]) { const s = new THREE.Shape(); s.moveTo(0, -.034); s.quadraticCurveTo(.012, -.022, .02, -.018); s.quadraticCurveTo(.012, -.004, .02, .008); s.quadraticCurveTo(.01, .016, 0, .036); s.quadraticCurveTo(-.01, .016, -.02, .008); s.quadraticCurveTo(-.012, -.004, -.02, -.018); s.quadraticCurveTo(-.012, -.022, 0, -.034); b.add('felt', new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }), c, x, y, .078, -.1, 0, rz); } b.add('felt', b.ball(.011, 12), '#b01622', .05, .6, .088);
    b.pipe('felt', [[-.01, .69, -.03], [-.03, .76, -.035], [0, .80, -.035], [.03, .76, -.035], [.04, .70, -.03]], .004, '#8e1420', 20);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'); g.fillStyle = '#8e1a22'; g.fillRect(0, 0, 64, 64); g.globalAlpha = .62; g.fillStyle = '#0f4a30'; g.fillRect(8, 0, 20, 64); g.fillRect(0, 8, 64, 20); g.globalAlpha = .9; g.fillStyle = '#d9b34a'; g.fillRect(44, 0, 2, 64); g.fillRect(0, 44, 64, 2); g.fillStyle = '#10131a'; g.fillRect(34, 0, 3, 64); g.fillRect(0, 34, 64, 3); } const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(22, 22);
    b.into(bear, { eye: std({ vertexColors: true, roughness: .08, envMapIntensity: 1.2 }), felt: std({ vertexColors: true, roughness: .95 }), tartan: std({ map: tt, roughness: .8 }) }); }
  /* the painting, in its honey-coloured frame */
  const painting = new THREE.Group(); { const b = bag(THREE, lite), W = .76, H = .895, F = .062; for (const e of [-1, 1]) { b.add('w', b.rbox(F, H + F * 2, .035, .006), '#a8683a', e * (W / 2 + F / 2), 0, .018); b.add('w', b.rbox(W + F * 2, F, .0352, .006), '#b07040', 0, e * (H / 2 + F / 2), .018); } b.into(painting, { w: std({ vertexColors: true, roughness: .5 }) });
    const t = new THREE.TextureLoader().load(new URL('./pluuume/tableau.webp', import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), std({ map: t, roughness: .62 })); p.position.z = .02; painting.add(p); }
  return { dog, bear, painting };
}
