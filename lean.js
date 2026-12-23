/* ---------------------------------------------------------------------------
   KEEPING LIGHT ON A PHONE. An iPhone shuts a page down, without a word, when
   it holds about a gigabyte, and opens it again from the start: to the person
   inside, that is being thrown out. Every painted picture is held twice, the
   canvas it was painted on and the graphics chip's own copy, and only the
   second is looked at. So, on phones and tablets: a street picture goes to the chip as soon as it is
   painted and its canvas is let go (letGo), what is out of sight gives up its
   copies (drop), and a room left behind is taken down whole (dismantle).
   --------------------------------------------------------------------------- */
export const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !/OculusBrowser|Quest/.test(navigator.userAgent);
/* An iPad of the fifth generation (2017) and its like: two gigabytes for everything, a chip from 2015, and stopped for good at iOS 16, which is
   how it is known (Safari 17 brought URL.canParse). It gets the lightest lab of all. ?ipad=vieux tries it anywhere, ?ipad=neuf turns it off. */
export const MID = PHONE && !!globalThis.vrMid;   /* the medium version, worked out at the same place */
export const FLAT = PHONE && (!!globalThis.vrOld || !!globalThis.vrMid);   /* both: no photographs, plain colours (photo.js, photo-lay.js) */
export const OLD = PHONE && !!globalThis.vrOld;   /* worked out at the top of index.html, before anything loads */
/* A picture just painted goes to the chip at once and its canvas is let go, before the next one is painted: an iPhone also
   allows a page only so much canvas at a time (some 384 MB), and past it every new one comes out black. One step behind,
   so whoever asked for it can still say how it repeats. Not for a picture that is painted again later (userData.keep). */
/* A hand-held screen cannot show a shop front as finely as it is painted: it goes to the chip at about 70 % each way, half the weight.
   With every shop added to the street, full size had grown past what an iPhone allows, and a quick look around closed the page. */
const shrink = o => { const w = o.cv.width, h = o.cv.height, a = w * h; if (a < (FLAT ? 90000 : 200000) || o.t.userData.full) return; const f = OLD ? Math.min(.45, Math.sqrt(170000 / a)) : MID ? Math.min(.5, Math.sqrt(200000 / a)) : POCKET ? Math.min(.62, Math.sqrt(420000 / a)) : Math.min(.72, Math.sqrt(700000 / a)), c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(o.cv, 0, 0, c.width, c.height); o.t.image = c; };
/* nothing anywhere goes to the chip wider than this on a phone */
export function lighter(renderer) { if (PHONE) renderer.capabilities.maxTextureSize = Math.min(FLAT ? 1024 : 2048, renderer.capabilities.maxTextureSize); }
/* a shape that never changes: once the chip has it, the page's own copy of its numbers goes. A ray meets its box from then on */
export function chipOnly(m) { if (!PHONE) return m; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInterleavedBufferAttribute) a.onUpload(function () { this.array = NONE; });
  if (!Object.hasOwn(m, 'raycast')) { const real = m.raycast; m.raycast = function (ray, hits) { if (this.geometry.attributes.position.array !== NONE) return real.call(this, ray, hits); const inv = this.matrixWorld.clone().invert(), r = ray.ray.clone().applyMatrix4(inv), p = r.intersectBox(this.geometry.boundingBox, r.origin.clone()); if (!p) return; p.applyMatrix4(this.matrixWorld); const d = ray.ray.origin.distanceTo(p); if (d >= ray.near && d <= ray.far) hits.push({ distance: d, point: p, object: this }); }; } return m; }
const NONE = new Float32Array(0);
/* the small ones, held in one hand: less room still, and a smaller glass to see it on */
export const POCKET = PHONE && (OLD || MID || Math.min(screen.width, screen.height) < 500);
let wait = null;
const send = () => { const o = wait; wait = null; if (!o || o.t.userData.keep || o.t.mapping !== 300 || o.cv.width * o.cv.height < 40000) return; try { shrink(o); o.renderer.initTexture(o.t); const c = o.t.image; o.cv.width = o.cv.height = 1; if (c !== o.cv) c.width = c.height = 1; } catch (e) { console.warn('lean: kept a canvas', e); } };
export function letGo(t, cv, renderer) { if (!PHONE || !renderer) return t; send(); wait = { t, cv, renderer }; setTimeout(send, 0); return t; }
const each = (root, fn) => root.traverse(o => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) { for (const v of Object.values(m)) if (v && v.isTexture) fn(v, o, m); for (const u of Object.values(m.uniforms || {})) if (u && u.value && u.value.isTexture) fn(u.value, o, m); } });
/* out of sight for now: the chip's copies go, and come back by themselves the next time it is looked at */
export function shed(root) { const seen = new Set(); each(root, t => { if (!t.isRenderTargetTexture && !seen.has(t)) { seen.add(t); t.dispose(); } });
  root.traverse(o => { if (o.userData && o.userData.rest) o.userData.rest(); if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); return seen.size; }   /* on any machine: a place left behind. Its mirror's picture and its lamps' shadow sheets go too, and come back by themselves */
export function drop(root) { return PHONE ? shed(root) : 0; }
/* pictures painted once, in a place left for a while: folded away as small files, their canvases let go (a hundred megabytes for the
   studio alone), and painted back when you return. One that has been painted again since is never folded */
const folded = new Map();
export function stow(roots) { if (!PHONE) return; const L = new Set(); for (const root of roots) each(root, t => { const c = t.image; if (typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement && t.version === 1 && !t.userData.keep && c.width * c.height > 60000 && !folded.has(t)) L.add(t); }); (async () => { for (const t of L) { const c = t.image, v = t.version; const b = await new Promise(r => c.toBlob(r, 'image/png')); if (!b || t.version !== v || stow.back) { if (stow.back) return; continue; } folded.set(t, { b, w: c.width, h: c.height, c }); c.width = c.height = 1; } })(); stow.back = false; }
export async function unstow() { stow.back = true; await Promise.all([...folded].map(async ([t, o]) => { folded.delete(t); try { const i = await createImageBitmap(o.b); o.c.width = o.w; o.c.height = o.h; o.c.getContext('2d').drawImage(i, 0, 0); i.close(); t.dispose(); /* looked at meanwhile, it went to the chip one dot large: that copy goes */ t.needsUpdate = true; } catch (e) { console.warn('lean: a picture did not come back', e); } })); }
/* left for good: everything goes (the next visit builds it again) */
export function dismantle(root) { const seen = new Set(); each(root, t => { if (!seen.has(t)) { seen.add(t); t.dispose(); const c = t.image; if (typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement && !c.__back) c.width = c.height = 1; } });   /* a canvas that looks after itself (once, with a way back) may be shared with a place still standing */
  root.traverse(o => { if (o.userData && o.userData.free) o.userData.free(); if (o.isLight && o.dispose) o.dispose();   /* a lamp's shadow sheet (thirty megabytes for a large one) was left on the chip by every room taken down */
    if (o.geometry) o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) m.dispose(); if (o.isInstancedMesh) o.dispose(); }); root.removeFromParent(); }

/* A PICTURE PAINTED ONCE AND FOR ALL (a sign, a runway, a sheet of wings): when the chip has taken it, its canvas is let go, the same weight again
   given back. Not for one that is painted again later, nor for one whose copies (clone) are laid down afterwards with other settings. With `again`
   (a way to paint the canvas afresh) the picture comes back by itself if the chip's copy is ever thrown away or lost. */
const lost = new Set();
export function once(t, again = null) { if (!PHONE || typeof HTMLCanvasElement === 'undefined') return t;
  t.onUpdate = () => { const c = t.image; if (c instanceof HTMLCanvasElement && c.width * c.height > 4096) c.width = c.height = 1; };
  if (again) { const c = t.image, back = () => { if (c.width < 2) again(c); }; t.addEventListener('dispose', back); if (!c.__back) { c.__back = back; lost.add(c); } } return t; }
/* the chip lost everything (a long sleep): what was let go with a way back is painted again before it is asked for */
export function revive() { for (const c of lost) { try { c.__back(); } catch (e) { console.warn('lean: a picture did not come back', e); } } }

/* THE SAME CORNER, WRITTEN ONCE. A shape put together face by face writes each corner again for every face that meets there. Here every corner that
   is the same to the last bit (its place, its facing, its colour, whatever it carries) is kept once and the faces point at it: nothing changes on
   the screen, and a round shape weighs a third of what it did. Left alone when it would save less than a sixth. */
export function weld(THREE, g) { if (g.index || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return g; const names = Object.keys(g.attributes), A = names.map(k => g.attributes[k]); if (!A.length || A.some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute)) return g;
  const n = A[0].count; if (n < 12 || A.some(a => a.count !== n)) return g;
  const W = A.map(a => { const r = a.array; return r instanceof Float32Array && r.byteOffset % 4 === 0 ? new Uint32Array(r.buffer, r.byteOffset, r.length) : r; }), F = A.map(a => a.array instanceof Float32Array), S = A.map(a => a.itemSize);
  let size = 1; while (size < n * 2) size <<= 1; const mask = size - 1, table = new Int32Array(size).fill(-1), to = new Uint32Array(n), first = new Uint32Array(n); let u = 0;
  for (let i = 0; i < n; i++) { let h = 2166136261; for (let a = 0; a < W.length; a++) { const w = W[a], s = S[a], o = i * s; for (let k = 0; k < s; k++) { let v = w[o + k]; if (F[a] && v === 2147483648) v = 0; h = Math.imul(h ^ v, 16777619); } }
    let slot = (h ^ (h >>> 15)) & mask;
    for (;;) { const j = table[slot]; if (j < 0) { table[slot] = u; first[u] = i; to[i] = u++; break; } const q = first[j]; let same = true; for (let a = 0; a < W.length && same; a++) { const w = W[a], s = S[a], o = i * s, p = q * s; for (let k = 0; k < s; k++) { let x = w[o + k], y = w[p + k]; if (F[a]) { if (x === 2147483648) x = 0; if (y === 2147483648) y = 0; } if (x !== y) { same = false; break; } } } if (same) { to[i] = j; break; } slot = (slot + 1) & mask; } }
  if (u > n * .84) return g;
  names.forEach((k, a) => { const old = A[a], s = S[a], src = old.array, out = new src.constructor(u * s); for (let j = 0; j < u; j++) { const o = first[j] * s, p = j * s; for (let c = 0; c < s; c++) out[p + c] = src[o + c]; } const b = new THREE.BufferAttribute(out, s, old.normalized); b.usage = old.usage; b.name = old.name; if (old.gpuType !== undefined) b.gpuType = old.gpuType; g.setAttribute(k, b); });
  g.setIndex(new THREE.BufferAttribute(u > 65535 ? to : new Uint16Array(to), 1)); return g; }

/* the old iPad draws thirty pictures a second, evenly, rather than forty one moment and twenty the next; and where even that is too
   much, the picture is made a little coarser until it keeps up (a new place starts sharp again). True: this one is skipped */
let drawn = 0, slow = 0, seen = 0, where = null; const TOP = OLD && Math.min(screen.width, screen.height) < 500 ? 1.5 : 1; let grain = TOP;
export function rest(now, renderer, place) { if (!OLD && !MID) return false; const gap = now - drawn; if (gap < 27) return true; drawn = now;
  if (place !== where) { where = place; seen = -60; slow = 0; if (grain !== TOP) renderer.setPixelRatio(grain = TOP); }
  if (gap < 1000 && ++seen > 0) { if (gap > 44) slow++; if (seen >= 60) { if (slow > 36 && grain > TOP * .7) renderer.setPixelRatio(grain = grain > TOP * .9 ? TOP * .85 : TOP * .7); seen = slow = 0; } } return false; }
/* THE CHEAP LIGHT, for the old iPad. A 2015 chip cannot work out a glossy reflection for every dot of the screen. There, a surface only takes
   its colour, how much it faces each lamp, and a little of the room's own colour where it is metal: no gloss, no grain in relief. The words of
   three's own shaders are changed before the first one is built, so every room and every street gets it, whatever else they add of their own.
   And what would be a few dots wide is not drawn at all. */
export function plain(THREE, camera) { if (!OLD && !MID) return; const C = THREE.ShaderChunk;
  const A = 'const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight';
  C.lights_physical_pars_fragment += `
vec3 oldTint( const in PhysicalMaterial m ) { return m.diffuseContribution + m.specularColorBlended * m.metalness * .55; }
void oldDirect( const in IncidentLight directLight, ${A} ) { reflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( oldTint( material ) ); }
void oldAround( const in vec3 irradiance, ${A} ) { reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( oldTint( material ) ); }
void oldMirror( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, ${A} ) { reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ( material.diffuseContribution + material.specularColorBlended ); }
#undef RE_Direct
#define RE_Direct oldDirect
#undef RE_IndirectDiffuse
#define RE_IndirectDiffuse oldAround
#undef RE_IndirectSpecular
#define RE_IndirectSpecular oldMirror
`;
  C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment.replace(/(vec3 getIBLRadiance\([^{]*\{)/, '$1\n\treturn vec3( 0.0 );\n');
  C.normal_fragment_maps = '';
  const F = THREE.Frustum.prototype, real = F.intersectsObject, s = new THREE.Sphere(), eye = new THREE.Vector3(); let at = -1;
  F.intersectsObject = function (o) { if (!real.call(this, o)) return false; const b = o.boundingSphere || o.geometry.boundingSphere; if (!b) return true; const n = performance.now(); if (n - at > 8) { at = n; eye.setFromMatrixPosition(camera.matrixWorld); } s.copy(b).applyMatrix4(o.matrixWorld); return s.radius > s.center.distanceTo(eye) * (OLD ? .008 : .004); }; }
/* in each place, only its two strongest lamps are worked out; the soft light all round makes up for the others */
export function dim(THREE, root) { if ((!OLD && !MID) || root.userData.dimmed) return; root.userData.dimmed = true; const L = []; root.traverse(o => { if (o.isPointLight || o.isSpotLight) L.push(o); o.castShadow = false; }); const KEEP = OLD ? 2 : 4; if (L.length <= KEEP) return; L.sort((a, b) => b.intensity * (b.distance || 20) - a.intensity * (a.distance || 20)); for (const l of L.slice(KEEP)) l.layers.disableAll(); root.add(new THREE.AmbientLight(0xfff0e0, OLD ? .5 : .25)); }
