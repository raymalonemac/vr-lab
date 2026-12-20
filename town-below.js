/* ---------------------------------------------------------------------------
   THE TOWN FROM THE SKY. What the crew sees under them at lift-off and on the
   way down: the real town, its lakes, woods and roller coaster, seen from the
   rocket. The town itself is far too much to draw from here, so this is its
   portrait, taken from the real thing (town/): a photograph from straight
   above for each kind of season, the relief, every roof with its height, the
   trees, the track.

     const B = townBelow(THREE, { snow, lite });  B.g  a group in metres, the
     launch pad at 0,0,0 and the town straight ahead (−z);  B.set({ … })
   Fetched when the ride is entered, and let go with it.
   --------------------------------------------------------------------------- */
const url = n => new URL('./town/' + n, import.meta.url).href;
/* fall: 1 autumn (green turns to rust and gold), 2 spring (fresh green) */
export function townBelow(THREE, { snow = false, lite = false, fall = 0, leaves = null } = {}) {
  const g = new THREE.Group(), inner = new THREE.Group(), gone = []; g.add(inner); g.visible = false;
  const U = { uFade: { value: 1 }, uSmoke: { value: 0 }, uMist: { value: 0 }, uMap: { value: null }, uSnow: { value: snow ? 1 : 0 }, uBase: { value: new THREE.Vector2() }, uLight: { value: 1 }, uFall: { value: fall } };
  const COMMON = `uniform float uFade, uSmoke, uMist, uSnow, uLight; uniform vec2 uBase; uniform sampler2D uMap; varying vec3 vW; varying vec3 vV; varying vec3 vN; varying vec3 vC;
    float hs( vec2 p ) { p = fract( p * vec2( .1031, .1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
    vec3 photoAt( vec2 p ) { vec3 c = texture2D( uMap, vec2( ( p.x + 1650. ) / 3300., 1. - ( p.y + 1650. ) / 3300. ) ).rgb; if ( uFall > .5 ) { float gr = smoothstep( .0, .08, c.g - max( c.r, c.b ) ), l = dot( c, vec3( .33 ) ); float n = fract( sin( dot( floor( p / 9. ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); vec3 to = uFall < 1.5 ? mix( vec3( .62, .30, .10 ), vec3( .70, .55, .16 ), n ) * l * 2.3 : mix( c, vec3( .42, .62, .22 ) * l * 2.2, .6 ); c = mix( c, to, gr * ( uFall < 1.5 ? .85 : 1. ) ); } return c; }
    void done( vec3 c, float a ) { float d = length( vV ); c *= uLight; c = mix( c, vec3( .42, .55, .74 ) * uLight, .34 * ( 1. - exp( -d / 4200. ) ) ); c = mix( c, vec3( .62, .58, .62 ), uSmoke * exp( -distance( vW.xz, uBase ) / 300. ) ); c = mix( c, vec3( .70, .77, .88 ), uMist );
      gl_FragColor = vec4( c, a * uFade );\n#include <colorspace_fragment>\n}`;
  const VERT = (body = '') => `varying vec3 vW; varying vec3 vV; varying vec3 vN; varying vec3 vC; void main() { vec3 p = position; vN = normal; vC = vec3( 1. );
    #ifdef USE_INSTANCING\n p = ( instanceMatrix * vec4( p, 1. ) ).xyz;\n #endif
    #ifdef USE_INSTANCING_COLOR\n vC = instanceColor;\n #endif
    vW = p; ${body} vec4 v = modelViewMatrix * vec4( p, 1. ); vV = v.xyz; gl_Position = projectionMatrix * v; }`;
  const mat = (frag, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT(), fragmentShader: COMMON + frag, transparent: true, toneMapped: false, fog: false, ...o }); gone.push(m); return m; };
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
  let dead = false, ready = false;
  const img = new Image(); img.crossOrigin = 'anonymous'; const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = lite ? 4 : 8; gone.push(t); U.uMap.value = t;
  Promise.all([fetch(url('relief.json')).then(r => r.json()), new Promise((r, x) => { img.onload = r; img.onerror = x; img.src = url(snow ? 'vu-hiver.webp' : 'vu-ete.webp'); })]).then(([D]) => { if (dead) return;
    if (lite && img.width > 2048) { const c = document.createElement('canvas'); c.width = c.height = 2048; c.getContext('2d').drawImage(img, 0, 0, 2048, 2048); t.image = c; } t.needsUpdate = true;
    const H = bytes(D.h), n = D.n, st = (D.x1 - D.x0) / n, B = D.base, y0 = D.RY + B.h + .3; U.uBase.value.set(B.x, B.z);
    const hAt = (x, z) => { const a = Math.max(0, Math.min(n - .001, (x - D.x0) / st)), b = Math.max(0, Math.min(n - .001, (z - D.z0) / st)), i = a | 0, j = b | 0, u = a - i, v = b - j, q = (i, j) => H[j * (n + 1) + i] / 10; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
    /* the land */
    { const P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = D.x0 + i * st, z = D.z0 + j * st, near = Math.max(Math.abs(x - B.x), Math.abs(z - B.z)) < 222; P.push(x, Math.max(-.6, H[j * (n + 1) + i] / 10) - (near ? 3 : 0), z); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, c, b, b, c, d); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); gone.push(G);
      const m = new THREE.Mesh(G, mat(`void main() { vec2 under = abs( vW.xz - uBase ); if ( max( under.x, under.y ) < 219.5 ) discard;   /* the pad is a thing of its own (orbite-vr.js): two floors on one spot would flicker */ vec2 e = vec2( 1650., ${D.zed.toFixed(1)} ) - abs( vW.xz ); float wob = 60. * hs( floor( vW.xz / 9. ) ); float a = smoothstep( 15., 330., min( e.x, e.y ) + wob * .4 ); vec3 c = photoAt( vW.xz ); c *= .93 + .14 * hs( floor( vW.xz * .8 ) ); done( c, a ); }`, { depthWrite: true })); m.renderOrder = -15; m.frustumCulled = false; inner.add(m); }
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color(); const inst = (G, m, N, fn, order) => { const I = new THREE.InstancedMesh(G, m, N); for (let i = 0; i < N; i++) fn(I, i); I.frustumCulled = false; I.renderOrder = order; gone.push(G); inner.add(I); return I; };
    /* the houses */
    { const R = bytes(D.roofs), N = R.length / 5, TINT = ['#a5493a', '#8a3a30', '#b98a5e', '#d9c9a8', '#9a958e', '#ece6da', '#8c6a52', '#c4bcaa', '#b9b8b2', '#5f7f94', '#6f7c8c', '#cfcdc4']; const box = new THREE.BoxGeometry(1, 1, 1);
      inst(box, mat(`void main() { vec3 c; if ( vN.y > .5 ) { c = photoAt( vW.xz ); if ( uSnow > .5 ) c = mix( c, vec3( .74, .79, .86 ), .5 ); } else { float u = abs( vN.x ) > .5 ? vW.z : vW.x; vec2 q = vec2( u / 2.75, ( vW.y - 5. ) / 3.4 ), f = fract( q ); vec2 w = fwidth( q ); float aa = clamp( max( w.x, w.y ) * 1.2, .001, 1. ), win = smoothstep( .22 - aa, .22 + aa, f.x ) * ( 1. - smoothstep( .78 - aa, .78 + aa, f.x ) ) * smoothstep( .2 - aa, .2 + aa, f.y ) * ( 1. - smoothstep( .8 - aa, .8 + aa, f.y ) ); win = mix( win, .34, smoothstep( .5, 1.4, max( w.x, w.y ) ) ); float sun = vN.x > .5 ? 1.05 : vN.z < -.5 ? .8 : .58; c = vC * sun * ( .86 + .2 * smoothstep( 0., 30., vW.y ) ); c = mix( c, mix( vec3( .07, .10, .14 ), vec3( .34, .44, .56 ), hs( floor( q ) ) ) * ( .5 + sun * .5 ), win * step( 0., vW.y - 5. ) ); if ( vW.y < 5. ) c *= .6; } done( c, 1. ); }`), N, (I, i) => { const [a, b, c, d, h] = R.subarray(i * 5, i * 5 + 5); M4.compose(V.set((a + b) / 20, h / 20, (c + d) / 20), Q.identity(), S.set((b - a) / 10, h / 10, (d - c) / 10)); I.setMatrixAt(i, M4); I.setColorAt(i, C.set(TINT[(i * 7) % TINT.length])); }, -14); }
    /* the trees: conifers and round heads */
    { const T = bytes(D.trees), all = T.length / 4, keep = lite ? 4500 : all, A = [[], []]; for (let i = 0; i < keep; i++) A[T[i * 4 + 3] === 3 || T[i * 4 + 3] === 4 ? 0 : 1].push(i);
      const m = mat(`void main() { if ( vC.g < 2. && vW.y > -99. && hs( floor( ( vW.xz + vW.y * .7 ) * 3.1 ) ) < ( uSnow > .5 && vC.r > vC.g ? .62 : .12 ) ) discard; vec3 c = vC * ( .5 + .75 * max( 0., dot( normalize( vN ), normalize( vec3( .85, .95, -.3 ) ) ) ) ); done( mix( c, vec3( .78, .83, .9 ), uSnow * smoothstep( .3, .8, vN.y ) * .75 ), 1. ); }`);
      A.forEach((L, k) => { const G = k ? new THREE.IcosahedronGeometry(1, 1) : new THREE.ConeGeometry(1, 1, 7, 1); if (!L.length) return; inst(G, m, L.length, (I, i) => { const o = L[i] * 4, x = T[o] / 10, z = T[o + 1] / 10, s = T[o + 2] / 100, kd = T[o + 3], y = hAt(x, z), bush = kd === 5; if (k) M4.compose(V.set(x, y + (bush ? .6 : 5.2) * s, z), Q.setFromEuler(E.set(i, i * 2, 0)), S.set((bush ? 1 : 3) * s, (bush ? .8 : 3.7) * s, (bush ? 1 : 3) * s)); else M4.compose(V.set(x, y + 4.6 * s, z), Q.identity(), S.set(2.2 * s, 9.2 * s, 2.2 * s)); I.setMatrixAt(i, M4); const v = .8 + (i * 37 % 100) / 250; C.set(k ? (snow ? '#5c544c' : leaves ? leaves[i % leaves.length] : ['#4f6f2c', '#5f7f36', '#466626'][i % 3]) : ['#24462e', '#2c5236', '#1f3d28'][i % 3]).multiplyScalar(v); I.setColorAt(i, C); }, -13); }); }
    /* the roller coaster, 149 m high */
    { const c = bytes(D.coaster), L = []; for (let i = 0; i < c.length; i += 3) L.push(new THREE.Vector3(c[i] / 10, c[i + 1] / 10, c[i + 2] / 10)); const G = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true), L.length * 2, 1.7, 6, true); gone.push(G); const red = new THREE.Mesh(G, mat('void main() { done( vec3( .86, .07, .03 ) * ( .6 + .6 * max( 0., vN.y ) ), 1. ); }')); red.frustumCulled = false; red.renderOrder = -12; inner.add(red);
      const legs = L.filter((p, i) => i % 3 === 0 && p.y - hAt(p.x, p.z) > 5); inst(new THREE.CylinderGeometry(1, 1, 1, 5), mat('void main() { done( vec3( .62, .64, .68 ) * ( .6 + .5 * max( 0., vN.x ) ), 1. ); }'), legs.length * 2, (I, i) => { const p = legs[i >> 1], s = i & 1 ? 1 : -1, y = hAt(p.x, p.z), h = p.y - y, lean = s * h * .12; V.set(p.x + lean / 2, y + h / 2, p.z); M4.compose(V, Q.setFromEuler(E.set(0, 0, Math.atan2(lean, h))), S.set(.55, Math.hypot(h, lean), .55)); I.setMatrixAt(i, M4); }, -12); }
    inner.position.set(-B.x, -y0, -B.z); g.rotation.y = Math.atan2(-B.x, B.z); { const w = new THREE.Group(); g.remove(inner); w.add(inner); g.add(w); } API.turn = g.rotation.y; ready = true;
  }).catch(e => console.warn('town below:', e));
  const API = { turn: 0, g, get ready() { return ready; }, U, free() { dead = true; gone.forEach(o => o.dispose()); } }; return API;
}
