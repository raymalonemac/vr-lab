/* ---------------------------------------------------------------------------
   THE GROWING BUBBLE. A place lets you in as soon as what you stand in is made.
   You arrive in a world drawn in thin teal lines on black, and a sphere grows
   from where you stand: inside it, everything is its real, painted self; its
   edge is a bright teal rim that sweeps outwards over the ground, the walls
   and at last the sky.

   HOW THE LINES ARE DRAWN. Not with a wire version of every shape (three
   builds a second list of corners for each, tens of megabytes for a town, and
   a dense shape turns to a teal blur), and not with a second material on
   every object. The place is drawn once, as always, into a picture of its own
   that also keeps how far away every dot is. One more pass over the screen
   then decides, dot by dot: nearer than the bubble, the real colour; further,
   black, with a line wherever the distance jumps (the outline of a thing) or
   the surface turns (an edge of it). So every shape gets its lines whatever it
   is made of (copies, bones, leaves cut out of a picture, shapes moved by the
   chip), and the rim is exact to the dot.

   WHAT IT SAVES. Everything handed to hold() waits for the bubble. A plain solid
   shape that waits is drawn with ONE shared material that only says how far
   away it is: its own materials and pictures are not sent to the chip until
   the bubble reaches it, and then no more than a few new kinds of material in
   one picture, so the first picture of a place costs almost nothing and the
   rest is spread over the following ones. Glass, glows and other things with
   no outline of their own wait unseen. What is cut out of a picture or moved
   by the chip (leaves, far trees, animals) goes on being drawn as itself: only
   it knows its own outline. Nothing here touches .visible, which the places
   use for their own reasons: waiting things are moved to another layer of the
   camera and put back as they were.

     const W = lineWorld({ THREE, renderer, scene, camera });
     W.begin({ start: 5, double: 1.3, far: 1500 })   the bubble starts (not in a headset: there the place simply appears)
     W.hold(objects)                                 these wait for the bubble (also what is made later, while it grows)
     W.tick(dt, cap)                                 once a picture; cap: no further than this for now (the country is still being made)
     W.end()                                         everything real again, the picture and its pass given back
     bubbleRoom(THREE, space, { renderer, scene, camera })   a room built all at once: the same arrival, a second or two long
   --------------------------------------------------------------------------- */
const LINE = 21;   /* the camera layer of what is only drawn as distance for now */
let running = null;   /* one at a time: it borrows the renderer's own render */
const drawn = o => o.isMesh || o.isLine || o.isPoints || o.isSprite;

const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
const FRAG = `
uniform sampler2D tColor, tDepth; uniform mat4 uInvProj, uCamWorld; uniform vec2 uPx; uniform vec3 uTeal;
uniform float uR, uRim, uGrid, uCell, uSky, uCeil, uGlow;
varying vec2 vUv;
vec3 at( vec2 uv ) { float d = texture2D( tDepth, uv ).x; vec4 c = uInvProj * vec4( uv * 2. - 1., d * 2. - 1., 1. ); return c.xyz / c.w; }
float jump( float q, vec3 a, vec3 b, vec3 c, vec3 d ) { return abs( 1. / a.z + 1. / b.z + 1. / c.z + 1. / d.z - 4. * q ) / abs( q ); }   /* 1/z runs straight across a flat face: no false line on a floor seen at a slant */
void main() {
	vec4 col = texture2D( tColor, vUv ); vec3 P = at( vUv ); float dist = length( P );
	/* the sky has no distance of its own: it counts as a ceiling, reached overhead first and at the horizon last */
	vec3 dir = normalize( mat3( uCamWorld ) * P ); float far = dist > uSky ? min( dist, uCeil / max( dir.y, uCeil / dist ) ) : dist;
	bool real = col.a > .5;   /* painted as itself (what still waits for the bubble has only said how far away it is) */
	if ( real && far < uR - uRim * 5. ) { gl_FragColor = vec4( col.rgb, 1. ); return; }
	vec3 Pr = at( vUv + vec2( uPx.x, 0. ) ), Pl = at( vUv - vec2( uPx.x, 0. ) ), Pu = at( vUv + vec2( 0., uPx.y ) ), Pd = at( vUv - vec2( 0., uPx.y ) );
	float q = 1. / P.z, eD = smoothstep( .02, .06, jump( q, Pr, Pl, Pu, Pd ) );
	vec3 n1 = normalize( cross( Pr - P, Pu - P ) ), n2 = normalize( cross( Pl - P, Pd - P ) );
	float eN = smoothstep( .10, .40, 1. - dot( n1, n2 ) ) * ( 1. - smoothstep( 120., 380., dist ) ) * step( dist, uSky );
	float line = max( eD, eN );
	/* a soft halo round the outlines: the same test, two dots and a half further out */
	if ( uGlow > 0. ) { vec2 o = uPx * 2.5; line = max( line, uGlow * smoothstep( .02, .06, jump( q, at( vUv + vec2( o.x, o.y ) ), at( vUv + vec2( -o.x, o.y ) ), at( vUv + vec2( o.x, -o.y ) ), at( vUv - o ) ) ) ); }
	/* and, faintly, a net laid over every face (one line every uCell metres, the same in the whole world), so that a bare wall or the ground is not a black hole */
	float grid = 0.;
	if ( uGrid > 0. && dist < uSky ) { vec3 Wp = ( uCamWorld * vec4( P, 1. ) ).xyz / uCell, fw = fwidth( Wp ), a = abs( fract( Wp - .5 ) - .5 ) / max( fw, vec3( 1e-5 ) ), nw = abs( normalize( mat3( uCamWorld ) * n1 ) );
		vec3 l = ( 1. - smoothstep( .5, 1.4, a ) ) * ( 1. - smoothstep( .12, .45, fw ) ) * step( nw, vec3( .9 ) ); grid = max( l.x, max( l.y, l.z ) ) * uGrid * ( 1. - eD ); }
	float dim = .35 + .65 * exp( -dist / 420. );
	vec3 lines = uTeal * ( line + grid ) * dim;
	float k = far - uR, rim = ( 1. - smoothstep( 0., uRim, abs( k ) ) ) + .3 * ( 1. - smoothstep( 0., uRim * 5., abs( k ) ) );
	vec3 c = k < 0. && real ? col.rgb : lines;
	gl_FragColor = vec4( c + mix( uTeal, vec3( 1. ), .45 ) * rim, 1. );
}`;

export function lineWorld({ THREE, renderer, scene, camera, tint = '#17e8d2', shell = false }) {
  if (shell) return shellWorld({ THREE, scene, camera, tint });
  let rt = null, quad = null, mat = null, depthOnly = null, real = null, orig = null, on = false, R = 0, t0 = 0, opt = null, heldN = 0;
  const P = [], seen = new Set(), eye = new THREE.Vector3(), box = new THREE.Box3(), sph = new THREE.Sphere(), size = new THREE.Vector2(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pass = new THREE.Scene();
  /* 2: a plain solid shape, which can be drawn with the one shared material while it waits. 0: no outline of its own (see-through, a glow, dots, lines): it waits unseen.
     1: cut out of a picture, or moved by a shader of its own: it goes on being drawn as itself */
  const plain = m => m && !m.isShaderMaterial && !m.transparent && m.depthWrite !== false && !(m.alphaTest > 0) && m.blending === THREE.NormalBlending && m.visible !== false && (m.userData.plainShape === true || !Object.hasOwn(m, 'onBeforeCompile') || !/vertexShader/.test(String(m.onBeforeCompile)));
  const faint = m => !m || m.transparent || m.depthWrite === false || m.blending !== THREE.NormalBlending || m.colorWrite === false;
  const mats = o => Array.isArray(o.material) ? o.material : [o.material];
  const kind = o => !o.isMesh ? 0 : mats(o).every(faint) ? 0 : o.isBatchedMesh || (o.geometry && o.geometry.isInstancedBufferGeometry && !o.isInstancedMesh) || !mats(o).every(plain) ? 1 : 2;
  /* roughly, which program of the chip a material needs: two materials of the same sort cost one program between them */
  const prog = m => m.type + (m.map ? 'm' : '') + (m.vertexColors ? 'v' : '') + (m.envMap ? 'e' : '') + (m.normalMap ? 'n' : '') + (m.transparent ? 't' : '') + (Object.hasOwn(m, 'onBeforeCompile') && m.customProgramCacheKey ? m.customProgramCacheKey() : '');
  const off = (o, keys) => { const L = []; o.traverse(q => { if (!drawn(q) || !q.layers.mask || q.layers.mask === 1 << LINE) return; const k = kind(q); if (k === 1) return; L.push(q, q.layers.mask); q.layers.mask = k === 2 ? 1 << LINE : 0; for (const m of mats(q)) if (m) keys.add((q.isInstancedMesh ? 'i' : q.isSkinnedMesh ? 's' : '') + prog(m)); }); return L; };
  const back = L => { for (let i = 0; i < L.length; i += 2) { const m = L[i].layers.mask; if (m === 0 || m === 1 << LINE) L[i].layers.mask = L[i + 1]; } };
  const one = (o, depth, big) => { if (!o.visible || o.isLight || o.isCamera) return; box.setFromObject(o); if (box.isEmpty() || !isFinite(box.min.x + box.max.x + box.min.y + box.max.y + box.min.z + box.max.z)) return; box.getBoundingSphere(sph);
    if (sph.radius > big && depth < 3 && !drawn(o) && o.children.length > 1) { for (const c of o.children.slice()) one(c, depth + 1, big); return; }   /* a whole site: piece by piece */
    const keys = new Set(), L = off(o, keys); if (L.length) { P.push({ L, keys, x: sph.center.x, y: sph.center.y, z: sph.center.z, r: sph.radius }); heldN++; } };
  const draw = (s, c) => { renderer.getDrawingBufferSize(size); if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y);
    const auto = renderer.autoClear, sh = renderer.shadowMap.autoUpdate, mask = c.layers.mask;
    renderer.setRenderTarget(rt); real(s, c);
    if (P.length) { renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; c.layers.mask = 1 << LINE; const ov = s.overrideMaterial, bg = s.background; s.overrideMaterial = depthOnly; s.background = null; try { real(s, c); } finally { s.overrideMaterial = ov; s.background = bg; c.layers.mask = mask; renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sh; } }
    renderer.setRenderTarget(null); const u = mat.uniforms; u.uR.value = R; u.uRim.value = .012 * R + .04; u.uPx.value.set(1 / size.x, 1 / size.y); u.uInvProj.value.copy(c.projectionMatrixInverse); u.uCamWorld.value.copy(c.matrixWorld); real(pass, flat); };
  const W = {
    get on() { return on; }, get R() { return R; }, get waiting() { return P.length; }, get held() { return heldN; },
    begin(o = {}) { if (on || running || renderer.xr.isPresenting) return false; opt = { start: 5, double: 1.3, far: 1500, grid: .22, cell: 4, glow: .35, sky: 700, ceil: 140, samples: 0, big: 140, perFrame: 2, ...o };
      const dt = new THREE.DepthTexture(4, 4); dt.format = THREE.DepthStencilFormat; dt.type = THREE.UnsignedInt248Type;
      rt = new THREE.WebGLRenderTarget(4, 4, { depthTexture: dt, depthBuffer: true, stencilBuffer: true, samples: opt.samples, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
      rt.isXRRenderTarget = true; rt.texture.colorSpace = THREE.SRGBColorSpace;   /* so that three paints into it exactly what it would paint on the screen: each material's own tone and colour space, not a raw picture to be toned afterwards */
      mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tColor: { value: rt.texture }, tDepth: { value: dt }, uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uTeal: { value: new THREE.Color(tint).convertLinearToSRGB() }, uR: { value: 0 }, uRim: { value: .1 }, uGrid: { value: opt.grid }, uCell: { value: opt.cell }, uSky: { value: opt.sky }, uCeil: { value: opt.ceil }, uGlow: { value: opt.glow } } });
      quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; pass.add(quad);
      depthOnly = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, fog: false, toneMapped: false }); depthOnly.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n\tgl_FragColor = vec4( 0.0 );'); };   /* black, and marked as not painted yet: the pass over the screen draws lines there, even inside the bubble, until the thing itself is let in */
      orig = renderer.render; real = orig.bind(renderer); renderer.render = function (s, c) { if (!on || s !== scene || c !== camera || renderer.getRenderTarget() !== null || renderer.xr.isPresenting) return real(s, c); draw(s, c); };
      R = opt.start; t0 = 0; on = true; running = W; return true; },
    hold(list) { if (!on) return; for (const o of list) { o.updateWorldMatrix(true, true); one(o, 0, opt.big); } },
    /* cap: the bubble goes no further than this for now */
    tick(dt, cap = 1e9) { if (!on) return false; t0 += Math.min(dt, .1); R = Math.min(cap, Math.max(R, opt.start * Math.pow(2, t0 / opt.double))); if (R >= cap) t0 = Math.log2(Math.max(1, R / opt.start)) * opt.double;   /* held back: it goes on from here, not with a jump */
      if (P.length) { camera.getWorldPosition(eye); const best = []; for (let i = 0; i < P.length; i++) { const p = P[i], d = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) - p.r; if (d <= R) best.push([d, i]); }
        if (best.length) { best.sort((a, b) => a[0] - b[0]); const out = []; let fresh = 0; for (const [, i] of best) { const p = P[i]; let n = 0; for (const k of p.keys) if (!seen.has(k)) n++; if (n && fresh >= opt.perFrame) continue; if (n) fresh++; for (const k of p.keys) seen.add(k); out.push(i); if (out.length >= 300) break; }
          for (const i of out.sort((a, b) => b - a)) { back(P[i].L); P.splice(i, 1); } } }
      if (R >= opt.far && !P.length) { W.end(); return false; } return true; },
    all() { for (const p of P) back(p.L); P.length = 0; },
    /* straight to this size (for whoever tries it out, or is about to jump far away) */
    jump(r) { if (!on) return; R = r; t0 = Math.log2(Math.max(1, r / opt.start)) * opt.double; },
    end() { if (!on) return; on = false; W.all(); renderer.render = orig; real = orig = null; if (running === W) running = null; pass.remove(quad); quad.geometry.dispose(); mat.dispose(); depthOnly.dispose(); rt.depthTexture.dispose(); rt.dispose(); rt = quad = mat = depthOnly = null; },
  };
  return W;
}

/* IN A HEADSET the same thing, made without a pass over the screen (each eye has its own view, and its picture belongs to the headset). A black shell stands round you, the
   bubble's own wall: it hides whatever is further off, exactly, for both eyes. On it, as if seen through it, every plain solid shape that is beyond is drawn a second time, black
   with thin teal lines (a net, and the turn of its edges), and only the part of it beyond. What has not been reached at all is drawn that way alone: its own pictures and
   programs wait. No second picture, no more memory; the shell and the lines come before anything see-through, so tablets, hands and signs near you are never covered.
   Nothing's own material, visibility or place is touched. The same words as above: begin, hold, tick, jump, all, end. */
function shellWorld({ THREE, scene, camera, tint }) {
  let on = false, R = 0, t0 = 0, opt = null, heldN = 0, mat = null, wall = null; const P = [], seen = new Set(), eye = new THREE.Vector3(), box = new THREE.Box3(), sph = new THREE.Sphere(), I = new THREE.Matrix4();
  const mats = o => Array.isArray(o.material) ? o.material : [o.material], keyOf = m => m.type + (m.map ? 'm' : '') + (m.vertexColors ? 'v' : '') + (m.envMap ? 'e' : '') + (m.normalMap ? 'n' : '') + (m.transparent ? 't' : '') + (Object.hasOwn(m, 'onBeforeCompile') && m.customProgramCacheKey ? m.customProgramCacheKey() : '');
  const solid = m => m && !m.isShaderMaterial && !m.transparent && m.depthWrite !== false && !(m.alphaTest > 0) && m.blending === THREE.NormalBlending && m.visible !== false && (m.userData.plainShape === true || !Object.hasOwn(m, 'onBeforeCompile') || !/vertexShader/.test(String(m.onBeforeCompile)));
  const canLine = o => o.isMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.morphTargetInfluences && o.geometry && !o.geometry.isInstancedBufferGeometry && mats(o).every(solid);
  const twin = o => { let q; if (o.isInstancedMesh) { q = new THREE.InstancedMesh(o.geometry, mat, 0); q.instanceMatrix = o.instanceMatrix; q.count = o.count; } else q = new THREE.Mesh(o.geometry, mat); q.name = 'line'; q.userData.twin = o; q.matrixAutoUpdate = false; q.matrixWorld.copy(o.matrixWorld); q.renderOrder = -99999; q.frustumCulled = o.isInstancedMesh ? false : o.frustumCulled; q.raycast = () => {}; o.add(q); return q; };
  const take = o => { const L = [], T = [], keys = new Set(), all = []; o.traverse(q => { if (drawn(q) && q.layers.mask && !q.userData.twin) all.push(q); }); for (const q of all) { L.push(q, q.layers.mask); if (canLine(q)) T.push(twin(q)); q.layers.mask = 0; for (const m of mats(q)) if (m) keys.add((q.isInstancedMesh ? 'i' : q.isSkinnedMesh ? 's' : '') + keyOf(m)); } return { L, T, keys }; };
  const one = (o, depth) => { if (!o.visible || o.isLight || o.isCamera) return; box.setFromObject(o); if (box.isEmpty() || !isFinite(box.min.x + box.max.x + box.min.y + box.max.y + box.min.z + box.max.z)) return; box.getBoundingSphere(sph); if (sph.radius > opt.big && depth < 3 && !drawn(o) && o.children.length > 1) { for (const c of o.children.slice()) one(c, depth + 1); return; }
    const x = sph.center.x, y = sph.center.y, z = sph.center.z, r = sph.radius, q = take(o); if (q.L.length) { P.push({ ...q, x, y, z, r, open: false }); heldN++; } };
  const show = p => { if (p.open) return; p.open = true; for (let i = 0; i < p.L.length; i += 2) if (p.L[i].layers.mask === 0) p.L[i].layers.mask = p.L[i + 1]; }, drop = p => { for (const q of p.T) q.removeFromParent(); p.T.length = 0; };
  const W = { get on() { return on; }, get R() { return R; }, get waiting() { return P.length; }, get held() { return heldN; },
    begin(o = {}) { if (on) return false; opt = { start: 5, double: 1.3, far: 1500, cell: 4, big: 140, perFrame: 1, ...o }; const side = THREE.DoubleSide;
      mat = new THREE.ShaderMaterial({ side, transparent: true, depthWrite: true, uniforms: { uR: { value: 0 }, uCell: { value: opt.cell }, uTeal: { value: new THREE.Color(tint) } },
        vertexShader: 'varying vec3 vW; void main() { vec4 p = vec4( position, 1. );\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\np = modelMatrix * p; vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `varying vec3 vW; uniform float uR, uCell; uniform vec3 uTeal; void main() { vec3 e = vW - cameraPosition, dx = dFdx( vW ), dy = dFdy( vW ); float d = length( e ); vec3 n = cross( dx, dy ); n /= max( length( n ), 1e-9 );
          vec3 q = vW / uCell, fw = abs( dx / uCell ) + abs( dy / uCell ), a = abs( fract( q - .5 ) - .5 ) / max( fw, vec3( 1e-5 ) ); vec3 l = ( 1. - smoothstep( .5, 1.5, a ) ) * ( 1. - smoothstep( .10, .40, fw ) ) * step( abs( n ), vec3( .9 ) ); float grid = max( l.x, max( l.y, l.z ) );
          if ( d < uR * .994 ) discard; float edge = pow( 1. - abs( dot( n, e / d ) ), 5. ), k = ( d - uR ) / ( .012 * uR + .04 ), rim = exp( -max( k, 0. ) ) + .25 * exp( -max( k, 0. ) * .2 );
          gl_FragColor = vec4( uTeal * ( grid * .8 + edge * .35 ) * ( .3 + .7 * exp( -d / 420. ) ) + mix( uTeal, vec3( 1. ), .35 ) * rim, 1. );\n#include <colorspace_fragment>\n}` });
      wall = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false })); wall.name = 'bubble-wall'; wall.renderOrder = -1e5; wall.frustumCulled = false; wall.raycast = () => {}; wall.userData.twin = true; scene.add(wall);
      R = opt.start; t0 = 0; on = true; this.place(); return true; },
    place() { camera.getWorldPosition(eye); wall.position.copy(eye); wall.scale.setScalar(R); mat.uniforms.uR.value = R; },
    hold(list) { if (!on) return; for (const o of list.slice()) { if (o === wall) continue; o.updateWorldMatrix(true, true); one(o, 0); } },
    tick(dt, cap = 1e9) { if (!on) return false; t0 += Math.min(dt, .1); R = Math.min(cap, Math.max(R, opt.start * Math.pow(2, t0 / opt.double))); if (R >= cap) t0 = Math.log2(Math.max(1, R / opt.start)) * opt.double; W.place();
      let fresh = 0; const near = []; for (const p of P) { p.d = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) - p.r; if (p.open || p.d <= R) near.push(p); } near.sort((a, b) => a.d - b.d);
      for (const p of near) { if (!p.open) { let n = 0; for (const k of p.keys) if (!seen.has(k)) n++; if (n && fresh >= opt.perFrame) continue; if (n) fresh++; for (const k of p.keys) seen.add(k); show(p); } if (p.d + 2 * p.r <= R || R >= opt.far) { drop(p); p.done = true; } }
      for (let i = P.length - 1; i >= 0; i--) if (P[i].done) P.splice(i, 1); else for (const q of P[i].T) if (q.isInstancedMesh) q.count = q.userData.twin.count;   /* whoever thins out a batch thins out its lines too */
      if (R >= opt.far && !P.length) { W.end(); return false; } return true; },
    all() { for (const p of P) { show(p); drop(p); } P.length = 0; },
    jump(r) { if (!on) return; R = r; t0 = Math.log2(Math.max(1, r / opt.start)) * opt.double; },
    end() { if (!on) return; on = false; W.all(); wall.removeFromParent(); wall.geometry.dispose(); wall.material.dispose(); mat.dispose(); wall = mat = null; } };
  /* whatever goes wrong in the arrival must never cost the place itself: it is dropped, and everything simply appears */
  for (const k of ['begin', 'hold', 'tick']) { const f = W[k]; W[k] = function (...a) { try { return f.apply(W, a); } catch (e) { console.warn('bubble: given up', e); try { W.end(); } catch { on = false; if (wall) wall.removeFromParent(); } return false; } }; }
  return W;
}

/* A ROOM is built all at once, as before; only its arrival changes. You stand in its lines, and the bubble takes a second or two to reach the far
   wall. What furnishes it and stands further than a few steps waits for the bubble (its pictures go to the chip as it is reached, not all in
   the first picture). */
export function bubbleRoom(THREE, space, { renderer, scene, camera, shell = false, start = .9, double = .28, far = 60 } = {}) {
  if (!space || !space.group || !space.update || space._bubble) return space; const W = lineWorld({ THREE, renderer, scene, camera, shell }), was = space.update, off = space.allOff; let first = true;
  space._bubble = W;
  space.update = function (t, dt, ...more) { if (first) { first = false; if (W.begin({ start, double, far, big: 3.5, cell: 1, sky: 1e9, ceil: 1e9, perFrame: 2 })) W.hold(space.group.children); } if (W.on) W.tick(dt || .016); return was.call(this, t, dt, ...more); };
  if (off) space.allOff = function (...a) { W.end(); first = true; return off.apply(this, a); };
  return space;
}
