/* ---------------------------------------------------------------------------
   THE AQUARIUM, after the great ones (Georgia, Dubai, Monterey, uShaka): a
   dark hall where the water gives all the light.
     the door, and the hall of jellies: two lit columns, sea nettles burning
       orange in one, moon jellies glowing blue in the other; a kelp forest
       in a tall tank on the left, sunlight coming down through it, a leopard
       shark slipping between the stalks; on the right a reef wall of
       anemones waving their arms, clownfish in them
     the glass tunnel: twelve metres of it, water all round and overhead,
       manta rays gliding over you, sharks circling, a school of silver fish
     the great window: the whole end of the hall is one pane of water, a
       whale shark going slowly by, sharks, mantas, a ball of sardines that
       turns on itself, a reef along the bottom; people stand before it, and
       there are benches
   The water is drawn, not lit: blue that deepens with distance and with
   depth, light shafts from the surface, the net of light on the sand.
   Everything that swims bends as it swims (on the chip). Quest 2 and phones
   get fewer fish.
   --------------------------------------------------------------------------- */
import { PHONE } from './lean.js';
import { seaShapes, seaSkin } from './sea-life.js';
import { coralBed, reefRock, rocky } from './tank-life.js';
const P = Math.PI;
const WATER_V = 'varying vec3 vW, vN; varying vec2 vU; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
/* the colour of the water at a point seen from the camera: deeper and bluer with distance; light from above */
const FOG = `uniform float uT, uTop; uniform vec3 uO;
  vec3 deep(float y) { return mix(vec3(.004, .03, .075), vec3(.03, .26, .42), smoothstep(-.5, uTop + .6, y)); }
  float caus(vec2 p, float t) { vec2 a = p * 1.35 + vec2(t * .21, t * .17); float v = sin(a.x + sin(a.y * 1.3 + t * .9)) * sin(a.y + sin(a.x * 1.1 - t * .8)); vec2 b = p * 2.3 - vec2(t * .15, -t * .23); float u = sin(b.x + sin(b.y * 1.2 - t)) * sin(b.y + sin(b.x * .9 + t * .7)); return pow(1. - abs(v), 7.) * .7 + pow(1. - abs(u), 9.) * .5; }
  vec3 under(vec3 c, vec3 w) { float d = length(w - cameraPosition); return mix(c, deep(w.y), 1. - exp(-max(d - uO.x, 0.) * uO.y)); }`;
const WATER_F = `varying vec3 vW, vN; varying vec2 vU; ${FOG}
  void main() { vec3 n = normalize(vN), c, see = normalize(vW - cameraPosition); if (dot(n, see) > 0.) n = -n;   /* the side turned to the eye, whichever face is drawn (Dec 2026: seen from inside the box it was the other one: the sand was on the ceiling and the surface underfoot) */
    float s = pow(.5 + .5 * sin(dot(vW.xz, vec2(.9, .6)) * 1.3 + sin(vW.x * .31 + uT * .2) * 2.2 + uT * .15), 10.) * smoothstep(.3, uTop, vW.y); vec3 open = deep(vW.y) * 1.05 + vec3(.25, .55, .65) * s * .3;   /* open water: shafts of light from the surface, drifting */
    float k1 = caus(vW.xz * .8, uT); vec3 sand = vec3(.27, .27, .22) * (.6 + .2 * sin(vW.x * 3.1 + sin(vW.z * 2.3))) + vec3(.3, .62, .72) * k1 * .42;   /* sand, under the net of light */
    float k2 = caus(vW.xz * .5, uT * 1.3); vec3 top = mix(deep(uTop) * 1.15, vec3(.42, .74, .86), k2 * .62) + vec3(.10, .20, .22) * smoothstep(.62, .95, see.y);   /* the surface from below: bright straight overhead… */
    { float e = min(min(vU.x, 1. - vU.x), min(vU.y, 1. - vU.y)); top = mix(open, top, smoothstep(0., .2, e) * (.22 + .78 * smoothstep(.28, .72, see.y))); }   /* …and further off it only mirrors the water: no edge to be seen where it meets the walls of the tank */
    c = mix(open, sand, smoothstep(.45, .85, n.y)); c = mix(c, top, smoothstep(-.45, -.85, n.y));
    gl_FragColor = vec4(under(c, vW), 1.);
    #include <colorspace_fragment>
  }`;

export function aquariumHall(T) {
  const { THREE, group, put, pool, halo, hw, hd, rnd, pick } = T, low = !!T.low, lite = low || PHONE, H = T.H || 6, ticks = T.ticks;
  const U = { uT: { value: 0 }, uTop: { value: H }, uO: { value: new THREE.Vector3(2, .085, 0) } };
  ticks.push(t => { U.uT.value = t % 1000; });
  const water = () => new THREE.ShaderMaterial({ uniforms: U, vertexShader: WATER_V, fragmentShader: WATER_F, side: THREE.BackSide });
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.raycast = () => {}; group.add(o); return o; };
  /* anything lit that lives in the water: fogged like the water, bending as it swims (wig: how much, by the local z) */
  const wet = (o = {}, { wig = 0, flap = 0, glow = 0, spots = 0, tag = '' } = {}) => { const m = new THREE.MeshStandardMaterial({ roughness: .5, metalness: .1, ...o }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.uniforms.uWig = { value: wig }; s.uniforms.uFlap = { value: flap }; s.uniforms.uGlow = { value: glow };   /* Dec 24, 2026: how much each one bends, flaps and glows is a number handed to the shader, not written into it: every kind of fish had a shader of its own to build, 128 for the hall */
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iP; uniform float uT; uniform float uWig; uniform float uFlap; varying vec3 vL; varying vec3 vWp;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vL = position; float ph = iP;
        ${wig ? `transformed.x += sin(position.z * 5.5 - uT * (6. + fract(ph) * 3.) + ph * 6.28) * uWig * smoothstep(.35, -.55, position.z) * (.4 + .6 * smoothstep(.0, -.5, position.z));` : ''}
        ${flap ? `transformed.y += sin(uT * 1.6 + ph * 6.28 - abs(position.x) * 1.4) * pow(abs(position.x), 1.4) * uFlap;` : ''}`).replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uGlow; varying vec3 vL; varying vec3 vWp; ${FOG}`).replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(1.25, .45, smoothstep(-.25, .3, vL.y));   /* pale below, dark on the back */
        ${spots ? 'vec2 sp = vL.zx * vec2(9., 14.); vec2 cs = fract(sp) - .5; float dot_ = smoothstep(.22, .12, length(cs)) * step(.0, vL.y + .02) * step(.3, fract(sin(dot(floor(sp), vec2(12.9, 78.2))) * 43758.5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85, .9, .95), dot_ * .85);' : ''}`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n gl_FragColor.rgb += diffuseColor.rgb * uGlow; gl_FragColor.rgb = under(gl_FragColor.rgb, vWp);`); };
    m.customProgramCacheKey = () => 'wet' + (wig ? 1 : 0) + (flap ? 1 : 0) + spots + tag; return m; };
  /* a school of one kind: n instances, set(i, x, y, z, yaw, pitch, roll, s) */
  /* Dec 2026: the reef, made real. sea(o): a lit material fogged like the water; sandBed: rippled sand that rises and falls; reef(): a bed of corals, stones and sponges that sway (tank-life.js) */
  const sea = o => { const m = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, ...o }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef USE_INSTANCING
        vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
      #else
        vWp = (modelMatrix * vec4(transformed, 1.)).xyz;
      #endif`); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; ${FOG}`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.rgb += diffuseColor.rgb * vec3(.55, .9, 1.) * caus(vWp.xz * .8, uT) * .55 * max(normal.y, 0.) + diffuseColor.rgb * ' + (low ? 'vec3(.26, .30, .26)' : 'vec3(.05, .12, .16)') + '; gl_FragColor.rgb = under(gl_FragColor.rgb, vWp);'); }; m.customProgramCacheKey = () => 'sea2' + (o.vertexColors ? 1 : 0) + (o.map ? 1 : 0); return m; };
  /* the sand of a tank: middle (cx, cz), size, the height of its foot, how high the dunes are. It rises from nothing at the glass and is never lower than the foot.
     sandY(x, z): how high the sand is there, for whatever stands on it. (Dec 2026: the beds were called with their height in the place of cz: every one of them lay in the
     middle of the hall, over the visitors' floor, and the tanks had none.) */
  const beds = [], dune = (x, z) => Math.sin(x * .55 + Math.sin(z * .4) * 1.4) * .6 + Math.sin(z * .7 + x * .2) * .4, lie = (b, x, z) => { const e = Math.max(0, Math.min(1, Math.min(b.w / 2 - Math.abs(x), b.d / 2 - Math.abs(z)) / .6)), k = e * (2 - e); return ((dune(x, z) + 1) * b.amp + Math.sin(x * 4.2 + z * 1.3 + Math.sin(z * .9) * 2) * .02 + .03) * k; };
  const sandY = (x, z) => { for (const b of beds) if (Math.abs(x - b.cx) <= b.w / 2 && Math.abs(z - b.cz) <= b.d / 2) return b.y + lie(b, x - b.cx, z - b.cz); return 0; };
  const sandBed = (cx, cz, w, d, y = .02, amp = .12) => { const b = { cx, cz, w, d, y, amp }, g = new THREE.PlaneGeometry(w, d, Math.round(w * (lite ? 3 : 6)), Math.round(d * (lite ? 3 : 6))).rotateX(-P / 2), p = g.attributes.position, c = [], A = new THREE.Color('#c8b890'), B = new THREE.Color('#9a8a6a'), Cc = new THREE.Color('#d8ccb0'); beds.push(b);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, lie(b, x, z)); const k = .5 + .5 * Math.sin(x * 1.7 + z * 2.3); const col = A.clone().lerp(B, Math.max(0, -dune(x, z)) * .6).lerp(Cc, k * .3); c.push(col.r, col.g, col.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = add(g, sea({ vertexColors: true, roughness: .95 }), cx, y, cz); m.raycast = () => {}; return m; };
  const reefBed = (cx, y, cz, w, d, n, seed, sc = 1) => { const b = coralBed(THREE, { w: w / sc, d: d / sc, n, seed, low: lite, env: T.R.ENV, mk: sea, rich: true }); b.group.position.set(cx, y, cz); b.group.scale.setScalar(sc); group.add(b.group); for (const o of b.group.children) { const up = (x, z) => Math.max(0, sandY(cx + x * sc, cz + z * sc) - y) / sc; if (o.isInstancedMesh) { const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) a[i * 16 + 13] += up(a[i * 16 + 12], a[i * 16 + 14]); } else o.position.y += up(o.position.x, o.position.z); }   /* each piece on the sand where it stands */ ticks.push(t => b.tick(t)); return b; };
  const herd = (geo, mat, n, cols, kinds) => { const m = new THREE.InstancedMesh(geo, mat, n), ip = new Float32Array(n), ik = new Float32Array(n); for (let i = 0; i < n; i++) { ip[i] = rnd(); ik[i] = kinds ? kinds(i) : 0; } geo.setAttribute('iP', new THREE.InstancedBufferAttribute(ip, 1)); geo.setAttribute('iK', new THREE.InstancedBufferAttribute(ik, 1)); m.frustumCulled = false; m.raycast = () => {}; const C = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, C.set(typeof cols === 'function' ? cols(i) : cols)); group.add(m);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), S = new THREE.Vector3();
    const PV = new Float32Array(n * 3), HD = new Float32Array(n * 3), SEEN = new Uint8Array(n);
    const set = (i, x, y, z, yaw, pitch = 0, roll = 0, s = 1) => { M.compose(V.set(x, y, z), Q.setFromEuler(E.set(pitch, yaw, roll)), S.set(s, s, s)); m.setMatrixAt(i, M); };
    /* Dec 2026: glide: give only where it is; it faces the way it goes, turns smoothly, leans into its turns and tips its nose up or down as it climbs or dives (no more flipping round on the spot) */
    const glide = (i, x, y, z, s = 1) => { const o = i * 3; if (!SEEN[i]) { SEEN[i] = 1; PV[o] = x; PV[o + 1] = y; PV[o + 2] = z - .01; HD[o] = 0; HD[o + 1] = 0; HD[o + 2] = 0; } const vx = x - PV[o], vy = y - PV[o + 1], vz = z - PV[o + 2], h = Math.hypot(vx, vz); PV[o] = x; PV[o + 1] = y; PV[o + 2] = z;
      if (h > 1e-5) { let d = Math.atan2(vx, vz) - HD[o]; d = Math.atan2(Math.sin(d), Math.cos(d)); HD[o] += d * .12; HD[o + 2] += (Math.max(-.5, Math.min(.5, -d * 3)) - HD[o + 2]) * .08; HD[o + 1] += (Math.max(-.45, Math.min(.45, -Math.atan2(vy, h))) - HD[o + 1]) * .1; } set(i, x, y, z, HD[o], HD[o + 1], HD[o + 2], s); };
    return { m, set, glide, up() { m.instanceMatrix.needsUpdate = true; } }; };

  /* ---- the animals: built once, head towards +z (sea-life.js) ---- */
  const SH = seaShapes(THREE, lite), skin = (k, o) => seaSkin(THREE, { U, FOG, ENV: T.R.ENV }, k, o), G = k => SH[k].clone();
  const lathe = (pts, n = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n).rotateX(P / 2);
  const flat = (pts, th = .006) => { const s = new THREE.Shape(); pts.forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }).translate(0, 0, -th / 2).rotateY(-P / 2); };   /* (u, v) = (z, y), a thin fin in the middle plane */
  const merge = list => { const out = new THREE.BufferGeometry(), all = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of all) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0; for (const g of all) { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; } out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return out; };
  const N = k => Math.max(2, Math.round(k * (low ? .35 : lite ? .55 : 1)));

  /* ======================= the hall of jellies (z 20 → 14) ======================= */
  /* drifting jellies: place(j, t) gives where each is (j.r, j.a, j.y in 0..1, j.s its size) */
  const jellyDrift = (n, col, nettle, place) => {
    const bell = new THREE.SphereGeometry(.5, lite ? 14 : 22, 8, 0, P * 2, 0, P / 2), tent = (() => { const L = []; const k = nettle ? 10 : 18; for (let i = 0; i < k; i++) { const a = i / k * P * 2, r = nettle ? .12 : .44, g = new THREE.PlaneGeometry(nettle ? .035 : .012, nettle ? 2.4 : .35, 1, 10).translate(0, nettle ? -1.2 : -.17, 0).rotateY(a).translate(Math.cos(a) * r, 0, Math.sin(a) * r); L.push(g); } if (nettle) for (let i = 0; i < 4; i++) L.push(new THREE.PlaneGeometry(.08, 1.1, 1, 10).translate(0, -.6, 0).rotateY(i * P / 4)); return merge(L); })();
    const JM = (op, len) => { const m = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, c: { value: new THREE.Color(col) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `attribute float iP; uniform float uT; varying float vY, vF; void main() { vec3 p = position; float pu = sin(uT * 1.9 + iP * 6.28); vY = p.y; ${len ? `p.x += sin(p.y * 2.6 + uT * 1.7 + iP * 6.) * p.y * p.y * .05; p.z += cos(p.y * 2.2 + uT * 1.3 + iP * 4.) * p.y * p.y * .05; p.y *= 1. + .12 * pu;` : 'p.xz *= 1. - .14 * pu * smoothstep(.5, 0., p.y); p.y *= 1. + .1 * pu;'} vec4 m = modelViewMatrix * instanceMatrix * vec4(p, 1.); vec3 n = normalize(normalMatrix * mat3(instanceMatrix) * normal); vF = abs(dot(n, normalize(-m.xyz))); gl_Position = projectionMatrix * m; }`,
      fragmentShader: `uniform vec3 c; varying float vY, vF; void main() { float a = ${len ? `${op} * smoothstep(${-len}, 0., vY)` : `(${op} * (1. - vF * .7) + .08) * (.6 + .6 * smoothstep(.0, .45, vY))`}; gl_FragColor = vec4(c * a, a); }` }); return m; };
    const B = herd(bell, JM(nettle ? .55 : .42, 0), n, col), Te = herd(tent, JM(nettle ? .5 : .35, nettle ? 2.4 : .4), n, col), J = Array.from({ length: n }, (_, i) => ({ r: rnd() * .42, a: rnd() * 6.3, y: rnd(), s: (nettle ? .32 : .26) + rnd() * .12, v: .035 + rnd() * .03 }));
    ticks.push((t, dt) => { for (let i = 0; i < n; i++) { const j = J[i]; j.y = (j.y + dt * j.v * .4) % 1; const [px, y, pz] = place(j, t), tilt = Math.sin(t * .4 + i) * .2; B.set(i, px, y, pz, t * .1 + i, tilt, 0, j.s); Te.set(i, px, y, pz, t * .1 + i, tilt, 0, j.s); } B.up(); Te.up(); }); };
  const jellies = (x, z, col, glow, n, nettle) => {
    put('cyl', 'plain', 1.6, .55, 1.6, x, .27, z, '#0a0f18'); put('cyl', 'plain', 1.6, .3, 1.6, x, H - .15, z, '#0a0f18'); put('cyl', 'plain', 1.5, .03, 1.5, x, .56, z, '#0a0f18');
    add(new THREE.CylinderGeometry(.74, .74, H - .85, 40, 1, true), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(glow) } }, side: THREE.BackSide, vertexShader: 'varying float vY; void main() { vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; varying float vY; void main() { gl_FragColor = vec4(c * (.02 + .16 * pow(1. - vY, 2.5)), 1.); }' }), x, .55 + (H - .85) / 2, z);   /* the water, lit from below */
    add(new THREE.CylinderGeometry(.76, .76, H - .85, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: .14, roughness: .05, metalness: .2, envMap: T.R.ENV, depthWrite: false }), x, .55 + (H - .85) / 2, z);
    halo(x, 1.0, z, glow, 'l', .5); pool(x, .012, z, 4.4, 4.4, glow, .45);
    jellyDrift(n, col, nettle, (j, t) => [x + Math.cos(j.a + t * .05) * j.r, .9 + j.y * (H - 2.3) + (nettle ? 2.0 * j.s : 0), z + Math.sin(j.a + t * .05) * j.r]); };
  jellies(-4.4, 17, '#ff8a3a', '#ff7a3a', N(9), true); jellies(4.4, 17, '#9ad8ff', '#3a7aff', N(14), false);

  /* ---- the kelp forest (left) and the reef wall (right): deep tanks in the side walls ---- */
  const tank = (sx, z0, z1, y0 = .55, y1 = H - .9) => { const x0 = sx * (hw - .02), x1 = sx * (hw - 1.55), w = Math.abs(x1 - x0), d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const box = add(new THREE.BoxGeometry(w, y1 - y0, d), water(), cx, (y0 + y1) / 2, cz);
    add(new THREE.PlaneGeometry(d, y1 - y0), new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: .1, roughness: .04, metalness: .3, envMap: T.R.ENV, depthWrite: false }), x1, (y0 + y1) / 2, cz).rotation.y = -sx * P / 2;
    put('box', 'gloss', .3, y0, d + .4, x1 - sx * .1, y0 / 2, cz, '#0b1520'); put('box', 'gloss', .3, H - y1, d + .4, x1 - sx * .1, (y1 + H) / 2, cz, '#0b1520'); for (const e of [z0 - .1, z1 + .1]) put('box', 'gloss', .3, H, .2, x1 - sx * .1, H / 2, e, '#0b1520');
    pool(x1 - sx * 1.2, .012, cz, 2.4, d, '#3ab8ff', .45); return { x0, x1, cx, cz, w, d, y0, y1, box }; };
  { const k = tank(-1, 14.8, 19.2), n = N(46), stalk = (() => { /* Dec 2026: real giant kelp: a thin stem with long tapered blades on alternate sides, each on its little gas float */
      const L = [new THREE.PlaneGeometry(.022, 1, 1, 18).translate(0, .5, 0)], nb = lite ? 8 : 14;
      for (let j = 0; j < nb; j++) { const y = .06 + j * (.9 / nb), e = j % 2 ? 1 : -1, lf = new THREE.PlaneGeometry(.075, .13, 1, lite ? 3 : 5), q = lf.attributes.position;
        for (let k = 0; k < q.count; k++) { const v = q.getY(k) / .13 + .5, w = Math.sin(Math.PI * Math.min(1, v * 1.15)) * (1 - v * .35); q.setX(k, q.getX(k) * w + Math.sin(v * 7 + j) * .006); q.setZ(k, Math.sin(v * 3.1) * .02 * e); }
        lf.translate(0, .065, 0).rotateZ(-e * (.55 + (j % 3) * .12)).rotateY(j * 1.7).translate(e * .012, y, 0); L.push(lf); L.push(new THREE.SphereGeometry(.011, 5, 4).scale(1, 2.2, 1).translate(e * .012, y, 0)); }
      return merge(L); })(), m = wet({ color: '#8a7a2a', side: THREE.DoubleSide, transparent: false }, { glow: 2.4, tag: 'kelp' });
    m.onBeforeCompile = (f => s => { f(s); s.vertexShader = s.vertexShader.replace('vL = position;', 'vL = position; transformed.x += sin(position.y * 1.3 + uT * .7 + iP * 6.) * position.y * position.y * .045; transformed.z += cos(position.y * 1.1 + uT * .5 + iP * 4.) * position.y * .06; '); })(m.onBeforeCompile);
    const kelp = herd(stalk, m, n, i => pick(['#e8c850', '#d8b040', '#e0c048', '#c8b838'])); for (let i = 0; i < n; i++) { const x = k.x0 + .12 + rnd() * (k.w - .3), z = k.cz + (rnd() - .5) * (k.d - .3), s = k.y1 - k.y0 - .1 - rnd() * 1.2; kelp.m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, k.y0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * P, 0)), new THREE.Vector3(1, s, 1))); } kelp.up();
    sandBed(k.cx, k.cz, k.w - .05, k.d - .05, k.y0 + .02, .05); { const rg = reefRock(THREE, 3, lite), rm = new THREE.InstancedMesh(rg, rocky(sea({ vertexColors: true, roughness: .9 })), 9), M4 = new THREE.Matrix4(); for (let i = 0; i < 9; i++) { const s0 = .25 + rnd() * .3; rm.setMatrixAt(i, M4.compose(new THREE.Vector3(k.x0 + .3 + rnd() * .9, k.y0 + .04, k.cz + (rnd() - .5) * k.d * .9), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(s0 * 1.3, s0, s0))); } rm.raycast = () => {}; group.add(rm); }
    const lep = herd(G('shark'), skin('shark', { wig: .06 }), 1, '#fff'), fish = herd(G('reef'), skin('reef', { wig: .1 }), N(12), '#fff', i => [2, 4, 4, 3][i % 4]);
    ticks.push(t => { const a = t * .22, z = k.cz + Math.sin(a) * (k.d / 2 - .9), x = k.cx + Math.sin(a * 2) * .2, dz = Math.cos(a); lep.glide(0, k.cx + Math.cos(a) * (k.w / 2 - .45), k.y0 + .55 + Math.sin(t * .3) * .2, z, 1.3); lep.up();
      for (let i = 0; i < fish.m.count; i++) { const b = t * (.3 + i % 3 * .1) + i * 2.1, zz = k.cz + Math.sin(b) * (k.d / 2 - .5), yy = k.y0 + .8 + (i * .37 % 1) * (k.y1 - k.y0 - 1.3) + Math.sin(b * 2) * .2; fish.glide(i, k.cx + Math.sin(i * 3.1) * .15 + Math.cos(b) * (k.w / 2 - .35) * (i % 2 ? 1 : -1), yy, zz, .22); } fish.up(); });
    halo(k.x1, H - 1.2, k.cz, '#e8f0a0', 'm', .4); }
  { const k = tank(1, 14.8, 19.2, .55, H - 1.4), n = N(22), geo = (() => { const L = [new THREE.CylinderGeometry(.06, .08, .1, 10).translate(0, .05, 0)]; const c = lite ? 14 : 24; for (let i = 0; i < c; i++) { const a = i / c * P * 2 + (i % 2) * .2, r = .03 + (i % 3) * .015; L.push(new THREE.CylinderGeometry(.003, .008, .14, 8, 5).translate(0, .07, 0).rotateZ(.5 + (i % 3) * .25).rotateY(a).translate(Math.cos(a) * r, .1, Math.sin(a) * r)); } return merge(L); })();
    const am = wet({ color: '#fff', roughness: .6 }, { glow: .55, tag: 'anemone' }); am.onBeforeCompile = (f => s => { f(s); s.vertexShader = s.vertexShader.replace('vL = position;', 'vL = position; float hh = max(position.y - .1, 0.); transformed.x += sin(uT * 1.3 + iP * 6. + position.z * 30.) * hh * .5; transformed.z += cos(uT * 1.1 + iP * 5. + position.x * 30.) * hh * .5;'); })(am.onBeforeCompile);
    const an = herd(geo, am, n, i => pick(['#ff8a4a', '#ff5a8a', '#ffd0a0', '#f070c0', '#ffb040', '#ffffff']));
    for (let i = 0; i < n; i++) { const y = k.y0 + .05, x = k.x0 - .25 - rnd() * (k.w - .5), z = k.cz + (rnd() - .5) * (k.d - .4), s = .8 + rnd() * .7; an.m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(s, s, s))); } an.up();
    for (let i = 0; i < 2; i++) { put('cyl', 'plain', .12 + rnd() * .1, k.y1 - k.y0, .12 + rnd() * .1, k.x0 - .3 - rnd() * .9, (k.y0 + k.y1) / 2, k.cz + (rnd() - .5) * k.d * .8, '#8a7058', rnd() * .2, 0, rnd() * .2); }   /* old piles, as in a harbour */
    sandBed((k.x0 + k.x1) / 2, k.cz, k.w - .05, k.d - .05, k.y0 + .02, .04); reefBed((k.x0 + k.x1) / 2 + .1, k.y0 + .02, k.cz, k.w - .3, k.d - .4, lite ? 12 : 26, 17, 1.6);
    const clown = herd(G('reef'), skin('reef', { wig: .12 }), N(10), '#fff', () => 0), horse = herd(G('seahorse'), skin('seahorse', {}), N(6), '#fff'), HS = Array.from({ length: horse.m.count }, (_, i) => ({ x: k.x0 - .3 - rnd() * (k.w - .6), z: k.cz + (rnd() - .5) * (k.d - .6), y: k.y0 + .35 + rnd() * (k.y1 - k.y0 - .9), p: rnd() * 6.3 }));
    ticks.push(t => { HS.forEach((h, i) => horse.set(i, h.x + Math.sin(t * .3 + h.p) * .05, h.y + Math.sin(t * .7 + h.p) * .06, h.z + Math.cos(t * .2 + h.p) * .08, -P / 2 + Math.sin(t * .25 + h.p) * .6, Math.sin(t * .9 + h.p) * .08, 0, .2)); horse.up(); });
    ticks.push(t => { for (let i = 0; i < clown.m.count; i++) { const b = t * (.6 + i % 3 * .2) + i * 1.7, zz = k.cz + Math.sin(b * .7) * (k.d / 2 - .5), yy = k.y0 + .3 + (i * .29 % 1) * (k.y1 - k.y0 - .7) + Math.sin(b * 1.9) * .1; clown.glide(i, k.cx + Math.sin(i * 2.3 + t * .3) * .2 + Math.cos(b * .7) * .4 * (i % 2 ? 1 : -1), yy, zz, .14); } clown.up(); }); }

  /* ======================= the tunnel (z 14 → 2) ======================= */
  const T0 = 14, T1 = 2, TR = 2.35, TZ = (T0 + T1) / 2, TL = T0 - T1;
  { const back = add(new THREE.CylinderGeometry(1, 1, TL, 40, 1, true, P / 2, P).rotateX(P / 2), water(), 0, 0, TZ); back.scale.set(hw - .1, H - .1, 1); back.rotation.z = 0;
    const sand = add(new THREE.PlaneGeometry(2 * (hw - .1), TL).rotateX(-P / 2), water(), 0, .03, TZ); sand.material.side = THREE.FrontSide; sand.visible = false;
    /* the ends of the water, round the tunnel's mouths: the hall side dark, the water side water */
    for (const [z, f] of [[T0, 1], [T1, -1]]) { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, H); s.lineTo(-hw, H); s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, TR + .12, 0, P, false); h.lineTo(-TR - .12, 0); s.holes.push(h); const g = new THREE.ShapeGeometry(s, 24); const wall = add(g, new THREE.MeshStandardMaterial({ color: '#08121c', roughness: .7 }), 0, 0, z + f * .02); if (f < 0) wall.rotation.y = P; const inn = add(g.clone(), water(), 0, 0, z - f * .02); inn.material.side = THREE.FrontSide; if (f > 0) inn.rotation.y = P;
      add(new THREE.TorusGeometry(TR + .12, .1, 8, 40, P), new THREE.MeshStandardMaterial({ color: '#1a2a3a', metalness: .7, roughness: .35, envMap: T.R.ENV }), 0, 0, z + f * .05); }
    const glass = add(new THREE.CylinderGeometry(TR, TR, TL, 48, 1, true, P / 2, P).rotateX(P / 2), new THREE.MeshStandardMaterial({ color: '#d8f4ff', transparent: true, opacity: .1, roughness: .03, metalness: .4, envMap: T.R.ENV, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false }), 0, 0, TZ); glass.rotation.z = 0;
    for (let z = T1 + 1; z < T0; z += 2) { const r = add(new THREE.TorusGeometry(TR + .02, .022, 8, 40, P), new THREE.MeshStandardMaterial({ color: '#5a7488', metalness: .8, roughness: .3, envMap: T.R.ENV }), 0, 0, z); }
    put('box', 'gloss', 3.2, .04, TL, 0, .02, TZ, '#0a1824'); for (const e of [-1, 1]) put('box', 'glow', .04, .02, TL, e * 1.55, .045, TZ, '#2ab8ff');
    for (let z = T1 + 1; z < T0; z += 2) pool(0, .05, z, 3, 2.6, '#2a9aff', .35);
    /* reef along the bottom outside the glass */
    for (const sd of [-1, 1]) { const x0 = TR + .4, x1 = hw - .3, cx = sd * (x0 + x1) / 2; sandBed(cx, TZ, x1 - x0 + .6, TL - .1, .01, .11); for (let z = T1 + 1.5; z < T0 - 1; z += lite ? 4 : 2.6) reefBed(cx, .06, z, x1 - x0 - .2, 2.2, lite ? 7 : 14, 31 + Math.round(z * 7) + (sd > 0 ? 100 : 0), 2.4); } }   /* Dec 2026: sand and a living reef outside the tunnel glass, not boxes */

  /* ======================= the great window (z = -6) ======================= */
  const WZ = -6, BZ = -hd + .05, OD = WZ - BZ, OZ = (WZ + BZ) / 2;
  { add(new THREE.BoxGeometry(2 * hw - .1, H - .1, OD - .1), water(), 0, (H - .1) / 2 + .02, OZ);
    add(new THREE.PlaneGeometry(2 * hw - .6, H - .7), new THREE.MeshStandardMaterial({ color: '#d8f4ff', transparent: true, opacity: .08, roughness: .02, metalness: .5, envMap: T.R.ENV, envMapIntensity: 1.6, depthWrite: false }), 0, H / 2, WZ + .02);
    put('box', 'gloss', 2 * hw, .35, .5, 0, .17, WZ + .2, '#07101a'); put('box', 'gloss', 2 * hw, .35, .5, 0, H - .17, WZ + .2, '#07101a'); for (const e of [-1, 1]) put('box', 'gloss', .32, H, .5, e * (hw - .16), H / 2, WZ + .2, '#07101a');
    put('box', 'glow', 2 * hw - .7, .03, .03, 0, .36, WZ + .46, '#3ab8ff');
    for (let x = -hw + 1; x < hw; x += 2.2) pool(x, .012, WZ + 2.6, 3.4, 5.5, '#3a9aff', .55);
    T.R.bulb(0, 2.6, WZ + 2, '#3a8aff', 1.2, false);
    /* the reef at the bottom of it */
    sandBed(0, OZ, 2 * hw - .3, OD - .3, .03, .15); { const big = reefRock(THREE, 9, lite), bm = new THREE.InstancedMesh(big, rocky(sea({ vertexColors: true, roughness: .9 })), lite ? 6 : 12), M4 = new THREE.Matrix4(); for (let i = 0; i < bm.count; i++) { const s0 = 1 + rnd() * 1.6, x = (rnd() - .5) * (2 * hw - 2), z = WZ - 5 - rnd() * (OD - 6); bm.setMatrixAt(i, M4.compose(new THREE.Vector3(x, sandY(x, z) - .05, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(s0 * 1.4, Math.min(1.15, s0 * (.6 + rnd() * .7)), s0))); } bm.raycast = () => {}; group.add(bm); }
    for (let z = WZ - 1.2; z > BZ + 1; z -= lite ? 5 : 3) reefBed(0, .08, z, 2 * hw - 1.6, 2.6, lite ? 10 : 22, 51 + Math.round(-z * 5), 2.8);   /* Dec 2026: rows of real reef all the way back, on rippled sand */
    for (const [x, ry, kid, c] of [[-4.6, .1, 0, '#2a3a4a'], [-3.9, -.05, 1, '#c84a3a'], [-1.2, 0, 0, '#3a3a3a'], [1.7, .08, 0, '#4a6a8a'], [2.3, -.1, 1, '#e8c84a'], [5.2, 0, 0, '#2a2a30']]) T.guy(x, WZ + 1.15 + rnd() * .4, ry, { s: kid ? .72 : 1, top: c });
    for (const x of [-4, 0, 4]) T.bench ? T.bench(x, WZ + 4.4, 0) : put('box', 'gloss', 2.4, .42, .5, x, .21, WZ + 4.4, '#1a2a3a');
  }
  /* ---- just behind the window glass: a crowd of bright reef fish, pink and blue corals, and things that wave on the bottom ---- */
  { const sway = (m, k, tag) => { m.onBeforeCompile = (f => s2 => { f(s2); s2.vertexShader = s2.vertexShader.replace('vL = position;', 'vL = position; float hh = max(position.y - ' + k[0] + ', 0.); transformed.x += sin(uT * ' + k[1] + ' + iP * 6. + position.z * 20.) * hh * ' + k[2] + '; transformed.z += cos(uT * ' + (k[1] * .85).toFixed(2) + ' + iP * 5. + position.x * 20.) * hh * ' + k[2] + ';'); })(m.onBeforeCompile); return m; };
    /* branching coral: a little tree of tapering stems */
    const twig = (() => { const L = []; let q = 77; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647; const grow = (x, y, z, ax, az, len, r, d) => { const g = new THREE.CylinderGeometry(r * .72, r, len, lite ? 6 : 9, 2).translate(0, len / 2, 0).rotateX(ax).rotateZ(az).translate(x, y, z); g.deleteAttribute('uv'); { const q = g.attributes.position, cc = []; for (let k = 0; k < q.count; k++) { const sh = .55 + .45 * Math.min(1, (q.getY(k) + .02) / .55); cc.push(sh, sh, sh); } g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); } L.push(g); const tx = x - Math.sin(az) * Math.cos(ax) * len, ty = y + Math.cos(az) * Math.cos(ax) * len, tz = z + Math.sin(ax) * len; { const tip = new THREE.SphereGeometry(r * .74, 7, 4).translate(tx, ty, tz); tip.deleteAttribute('uv'); tip.setAttribute('color', new THREE.Float32BufferAttribute(new Array(tip.attributes.position.count * 3).fill(1.05), 3)); L.push(tip); } if (d > 0) { const nb = d > 1 && rr() < .5 ? 3 : 2; for (let j = 0; j < nb; j++) grow(tx, ty, tz, ax + (rr() - .5) * 1.2, az + (j - (nb - 1) / 2) * .7 + (rr() - .5) * .5, len * (.68 + rr() * .2), r * .72, d - 1); } }; grow(0, 0, 0, 0, 0, .2, .02, lite ? 2 : 4); return merge(L); })();
    const nC = N(lite ? 26 : 46), corals = herd(twig, sway(wet({ color: '#fff', roughness: .6 }, { glow: .25, tag: 'coral' }), [.15, .6, .06], 'c'), nC, () => pick(['#d27a92', '#9a6aa8', '#d8a074', '#e8cfa8', '#7a92b8', '#b8645a', '#e894aa', '#c9b27a', '#6aa0a8']));
    for (let i = 0; i < nC; i++) { const x = (rnd() - .5) * (2 * hw - 1.6), z = WZ - .55 - rnd() * 3.2, sc = 1.4 + rnd() * 2.2; corals.m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, sandY(x, z) - .02, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6.3, 0)), new THREE.Vector3(sc, sc * (.8 + rnd() * .5), sc))); } corals.up();
    /* round brain corals and plate corals, pink and blue */
    /* (Dec 2026: the old round blobs and flat discs are gone: the reef rows carry real brain and table corals) */
    /* anemones and urchins along the very bottom of the glass: arms and spines that wave */
    const anem = (() => { const L = [new THREE.CylinderGeometry(.06, .08, .1, 10).translate(0, .05, 0)], c = lite ? 14 : 22; for (let i = 0; i < c; i++) { const a = i / c * P * 2 + (i % 2) * .2, r = .03 + (i % 3) * .015; L.push(new THREE.CylinderGeometry(.003, .008, .15, 8, 5).translate(0, .075, 0).rotateZ(.5 + (i % 3) * .25).rotateY(a).translate(Math.cos(a) * r, .1, Math.sin(a) * r)); } return merge(L); })();
    const nA = N(30), an = herd(anem, sway(wet({ color: '#fff', roughness: .6 }, { glow: .55, tag: 'anemone2' }), [.1, 1.3, .5]), nA, () => pick(['#ff6ab0', '#ff9a4a', '#9a6aff', '#5ad0ff', '#ffe06a', '#ff4a7a']));
    for (let i = 0; i < nA; i++) { const s = .9 + rnd() * 1.0, ax = (rnd() - .5) * (2 * hw - 1.4), az = WZ - .35 - rnd() * 1.6; an.m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(ax, sandY(ax, az), az), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(s, s, s))); } an.up();
    const urch = (() => { const L = [new THREE.SphereGeometry(.07, 10, 6, 0, P * 2, 0, P * .55)], c = lite ? 22 : 40; for (let i = 0; i < c; i++) { const u = (i + .5) / c, th = Math.acos(1 - u * .95), ph = i * 2.4; const g = new THREE.ConeGeometry(.005, .13, 6).translate(0, .1, 0).rotateX(th).rotateY(ph); L.push(g); } return merge(L); })();
    const nU = N(24), ur = herd(urch, sway(wet({ color: '#fff', roughness: .4 }, { tag: 'urchin' }), [.06, 1.9, .18]), nU, () => pick(['#3a1a4a', '#5a2a6a', '#2a1a3a', '#8a3a5a', '#1a2a4a']));
    for (let i = 0; i < nU; i++) { const s = .9 + rnd() * .8, ux = (rnd() - .5) * (2 * hw - 1.4), uz = WZ - .3 - rnd() * 2.2; ur.m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(ux, sandY(ux, uz), uz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(s, s, s))); } ur.up();
    /* the fish: small, bright, many, all along the glass */
    const nF = N(110), bright = herd(G('reef'), skin('reef', { wig: .13 }), nF, () => pick(['#ffd400', '#ff5a1a', '#1ac8ff', '#ff3a9a', '#7a3aff', '#2aff9a', '#ff8a00', '#00a8ff', '#ffe84a']), i => i % 5);
    const BF = Array.from({ length: nF }, () => ({ x: (rnd() - .5) * (2 * hw - 2), z: WZ - .7 - rnd() * 3.5, y: .5 + rnd() * 2.6, p: rnd() * 6.3, w: .3 + rnd() * .5, r: .5 + rnd() * 1.5 }));
    ticks.push(t => { for (let i = 0; i < nF; i++) { const f = BF[i], a = f.p + t * f.w + .35 * Math.sin(t * .37 + f.p * 3) + .12 * Math.sin(t * 1.3 + f.p); bright.glide(i, f.x + Math.sin(a) * f.r, f.y + Math.sin(a * 1.9) * .2 + .08 * Math.sin(t * .5 + f.p), f.z + Math.sin(a * .7) * .4, .2 + (i % 4) * .03); } bright.up(); }); }
  /* ---- the jelly wall: a long tank of sea nettles beside the window hall, bright blue behind them ---- */
  { const k = tank(1, -5.3, -.9, .45, H - .8); add(new THREE.PlaneGeometry(k.d, k.y1 - k.y0), new THREE.MeshBasicMaterial({ color: '#0a5a9a' }), k.x0 - .05, (k.y0 + k.y1) / 2, k.cz).rotation.y = -P / 2;
    jellyDrift(N(16), '#ff8a3a', true, (j, t) => [k.x0 - .3 - j.r * (k.w - .6), k.y0 + .4 + j.y * (k.y1 - k.y0 - .9) + 1.2 * j.s, k.cz + Math.sin(j.a + t * .04) * (k.d / 2 - .5)]); }
  /* ---- who swims in the great tank and round the tunnel ---- */
  const tankBox = { x: hw - 1, y0: .8, y1: H - .8, z0: WZ - 1.2, z1: BZ + 1.2 };
  const sharks = herd(G('shark'), skin('shark', { wig: .05 }), N(5), '#fff'), rays = herd(G('sting'), skin('sting', { flap: .25 }), N(4), '#fff'),
    whale = herd(G('whale'), skin('whale', { wig: .035 }), 1, '#fff'),
    mantas = herd(G('manta'), skin('manta', { flap: .55 }), N(5), '#fff'),
    school = herd(G('sardine'), skin('sardine', { wig: .14, metal: .55 }), N(220), '#fff'),
    reef = herd(G('reef'), skin('reef', { wig: .12 }), N(70), '#fff', i => i % 5);
  const SP = Array.from({ length: school.m.count }, (_, i) => ({ a: rnd() * P * 2, r: .4 + Math.sqrt(rnd()) * 1.6, y: (rnd() - .5) * 1.8, w: .8 + rnd() * .3, g: i < school.m.count * .55 ? 0 : 1 })), RF = Array.from({ length: reef.m.count }, (_, i) => ({ x: (rnd() - .5) * (2 * hw - 2), z: rnd() < .55 ? WZ - 1 - rnd() * (OD - 3) : T1 + .6 + rnd() * (TL - 1.2), y: .6 + rnd() * 1.3, p: rnd() * 6.3, w: .25 + rnd() * .4, r: .4 + rnd() * 1.2 }));
  for (const r of RF) if (r.z > 0 && Math.abs(r.x) < TR + .6) r.x = Math.sign(r.x || 1) * (TR + .6 + rnd() * 3);
  ticks.push(t => {
    /* the whale shark: a slow wide loop, all the way across the window */
    { const a = t * .085, x = Math.sin(a) * (hw - 3.4), z = OZ + Math.cos(a) * (OD / 2 - 3.4), dx = Math.cos(a), dz = -Math.sin(a) * (OD / 2 - 3.4) / (hw - 3.4); whale.set(0, x, 3.05 + Math.sin(t * .1) * .35, z, Math.atan2(dx, dz), Math.sin(t * .1) * .06, -.08, 6.5); whale.up(); }
    /* sharks: two round the tunnel, the rest in the great tank */
    for (let i = 0; i < sharks.m.count; i++) { let x, y, z, yaw; if (i < 2) { const a = t * (.16 + i * .03) + i * 3, R = TL / 2 - 1; z = TZ + Math.sin(a) * R; x = Math.cos(a) * (TR + 1.8 + i * 1.2); y = 3.15 + i * .85 + Math.sin(t * .3 + i) * .25; yaw = Math.atan2(-Math.sin(a) * (TR + 1.8 + i * 1.2), Math.cos(a) * R); } else { const a = t * (.13 + i * .02) + i * 2, rx = hw - 2 - (i % 3), rz = OD / 2 - 2 - (i % 2) * 2; x = Math.cos(a) * rx; z = OZ + Math.sin(a) * rz; y = 1.2 + (i * .7 % 3) + Math.sin(t * .2 + i) * .4; yaw = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz); } sharks.set(i, x, y, z, yaw, 0, Math.sin(t * .5 + i) * .08, 2.4 + (i % 2) * .5); } sharks.up();
    /* mantas: over the tunnel, and over the window */
    for (let i = 0; i < mantas.m.count; i++) { let x, y, z, yaw; if (i % 2 === 0) { const a = t * .14 + i; z = TZ + Math.sin(a) * (TL / 2 - 1.5); x = Math.sin(a * 2) * 1.6; y = TR + 1.1 + i * .25; yaw = Math.cos(a) > 0 ? 0 : P; yaw += Math.cos(a * 2) * .4 * Math.sign(Math.cos(a)); } else { const a = t * .1 + i * 1.3; x = Math.sin(a) * (hw - 3); z = OZ + Math.sin(a * 2) * (OD / 2 - 3); y = H - 1.6 - (i % 3) * .6; const dx = Math.cos(a) * (hw - 3), dz = 2 * Math.cos(a * 2) * (OD / 2 - 3); yaw = Math.atan2(dx, dz); } mantas.set(i, x, y, z, yaw, 0, Math.sin(t * .4 + i) * .15, 3.2); } mantas.up();
    /* the school: a ball that turns on itself, and a river over the tunnel */
    const c0x = Math.sin(t * .05) * 3, c0z = OZ + Math.cos(t * .07) * 3, c0y = 3.1 + Math.sin(t * .11) * .6;
    for (let i = 0; i < SP.length; i++) { const s = SP[i]; if (s.g === 0) { const a = s.a + t * s.w, x = c0x + Math.cos(a) * s.r * 1.4, z = c0z + Math.sin(a) * s.r, y = c0y + s.y + Math.sin(a * 2 + s.r) * .2; school.set(i, x, y, z, Math.atan2(-Math.sin(a) * 1.4, Math.cos(a)), 0, -.3, .2); } else { const u = ((s.a / 6.283 + t * .045 * s.w) % 1), z = T1 + .6 + u * (TL - 1.2), ang = s.r / 2 * .9 - .45 + Math.sin(u * 9 + s.y) * .1, rr = TR + .45 + s.y * .25 + .35, x = Math.sin(ang * 2.2) * rr, y = Math.cos(ang * 2.2) * rr; school.set(i, x, Math.max(.4, y), z, 0, 0, 0, .19); } } school.up();
    /* stingrays: two gliding over the stones of the window (no longer through them), the others resting on the sand beside the tunnel */
    for (let i = 0; i < rays.m.count; i++) { if (i % 2 === 0) { const a = t * .09 + i * 2, x = Math.sin(a) * (hw - 3), z = OZ + Math.cos(a * 1.3) * (OD / 2 - 2.5), dx = Math.cos(a) * (hw - 3), dz = -1.3 * Math.sin(a * 1.3) * (OD / 2 - 2.5); rays.set(i, x, 1.62 + Math.sin(t * .5 + i) * .14, z, Math.atan2(dx, dz), 0, Math.sin(t * .3 + i) * .06, 1.6); } else { const s0 = i === 1 ? 1 : -1, z = TZ + Math.sin(t * .05 + i) * 3; rays.set(i, s0 * (TR + 1.5), sandY(s0 * (TR + 1.5), z) + .07, z, Math.cos(t * .05 + i) > 0 ? 0 : P, 0, 0, 1.3); } } rays.up();
    for (let i = 0; i < RF.length; i++) { const r = RF[i], a = r.p + t * r.w; reef.set(i, r.x + Math.cos(a) * r.r, r.y + Math.sin(a * 1.7) * .15, r.z + Math.sin(a) * r.r * .6, Math.atan2(-Math.sin(a) * r.r, Math.cos(a) * r.r * .6), 0, 0, .22 + (i % 4) * .03); } reef.up(); });

  /* ---- the hall: dark; blue from the water; signs ---- */
  T.neon('AQUARIUM DES ABYSSES', '#3ae0ff', 6, 0, H - .7, T0 + .06, 0); T.neon('MÉDUSES', '#ff9a5a', 2, -hw + .02, H - 1.3, 17, P / 2);
  /* where feet may go: the halls, the tunnel's floor; never into the water */
  const ok = (x, z) => { if (z > hd - .45 || z < WZ + .45 || Math.abs(x) > hw - .45) return false; if (z > T0 + .2) { if (Math.abs(x) > hw - 1.95 && z > 14.6 && z < 19.4) return false; for (const cx of [-4.4, 4.4]) if (Math.hypot(x - cx, z - 17) < 1.15) return false; return true; } if (z > T1 - .2) return Math.abs(x) < 1.6; if (x > hw - 1.95 && z > -5.6 && z < -.6) return false; return true; };
  T.R.relief = { at: () => 0, ok, keep: (p, was) => { if (!ok(p.x, p.z)) { if (ok(was.x, p.z)) p.x = was.x; else if (ok(p.x, was.z)) p.z = was.z; else { p.x = was.x; p.z = was.z; } } } };
}
