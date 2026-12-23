/* ---------------------------------------------------------------------------
   REAL MATERIALS. Photographs of real brick, asphalt, snow, wood and stone
   (ambientCG) and a real sky (Poly Haven), all in the public domain (CC0),
   kept in photo/. See photo/LICENSE.txt for the list.

     photo(THREE, 'asphalt', { n: true })  a texture that fills itself when its picture arrives
     pattern('brick-old')                  a small neutral picture, ready at once, for painting walls with
     skyEnv(THREE, 'day')                  the sky's own light, for reflections (bright parts brighter than white)
   --------------------------------------------------------------------------- */
import { PHONE, POCKET, FLAT, once } from './lean.js';
const url = n => new URL('./photo/' + n, import.meta.url).href, pics = new Map();
const load = n => { let p = pics.get(n); if (!p) { const i = new Image(); p = { i, ok: false }; p.then_ = new Promise(r => { i.onload = () => { p.ok = true; r(i); }; i.onerror = () => r(null); }); i.src = url(n); pics.set(n, p); } return p; };
/* the few small pictures the painted walls need before they can be drawn: waited for, but never longer than this */
const CORE = [], ENVP = Promise.all(['env-day.png', 'env-room.png'].map(n => load(n).then_));
await Promise.race([Promise.all([...CORE, ENVP]), new Promise(r => setTimeout(r, 3500))]);
export const pattern = n => { const p = pics.get(n + '-p.jpg'); return p && p.ok ? p.i : null; };
/* on the older iPads nothing is photographed: each stuff is its own average colour, one dot large. Nothing to fetch, nothing to keep, nothing to filter */
const MEANS = { asphalt: '#717274', bark: '#7d6e49', 'brick-cream': '#a7a291', 'brick-old': '#7a6a64', 'brick-red': '#927664', 'brick-rose': '#90807a', 'brick-tan': '#827973', carpet: '#b2a78b', concrete: '#5e6366', 'course-old': '#8e9090', 'course-red': '#8c8c8c', grain: '#818181', grass: '#3b4f23', gravel: '#888378', litter: '#635c56', marble: '#acaeb6', parquet: '#503a2a', plaster: '#bebfb9', rock: '#8b8a87', slabs: '#727272', snow: '#d8e8f6', 'wood-dark': '#423023', 'wood-light': '#9a7f64', wood: '#846140' }, dots = new Map();
export const dot = (THREE, c, srgb = true) => { const k = c + srgb; if (!dots.has(k)) { const v = parseInt(c.slice(1), 16), t = new THREE.DataTexture(new Uint8Array([v >> 16, v >> 8 & 255, v & 255, 255]), 1, 1); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; dots.set(k, t); } return dots.get(k); };
export function photo(THREE, name, { srgb = true, rx = 1, ry = rx, aniso = 4, max = 0 } = {}) {
  if (FLAT && (name.endsWith('-n') || MEANS[name])) return dot(THREE, name.endsWith('-n') ? '#8080ff' : MEANS[name], srgb && !name.endsWith('-n'));
  const c = document.createElement('canvas'); c.width = c.height = 2; { const g = c.getContext('2d'); g.fillStyle = srgb ? '#8a8a88' : '#8080ff'; g.fillRect(0, 0, 2, 2); }
  const t = new THREE.Texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true;
  load(name + '.jpg').then_.then(i => { if (!i) return; let im = i; const m = max || (POCKET ? 384 : PHONE ? 512 : 1024), Src = THREE.TextureSource || THREE.Source;
    /* on a phone the reduced copy is made once for everybody who lays this photograph the same way (they share the chip's copy too), and its canvas
       is let go as soon as the chip has it; it is drawn again from the photograph if the chip's copy is ever thrown away */
    if (PHONE && i.width > m) { const k = [name, m, srgb, aniso].join('|'); let q = small.get(k);
      if (!q) { const cv = document.createElement('canvas'), fill = () => { cv.width = m; cv.height = Math.round(i.height * m / i.width); const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, cv.width, cv.height); }; fill(); small.set(k, q = { cv, fill, src: new Src(cv) }); } else if (q.cv.width < 2) q.fill();
      t.dispose(); t.source = q.src; t.version++; once(t, q.fill); return; }
    if (i.width > m) { im = document.createElement('canvas'); im.width = m; im.height = Math.round(i.height * m / i.width); const g = im.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, im.width, im.height); } t.dispose(); t.source = new Src(im); t.needsUpdate = true; });
  return t; }
const small = new Map();
/* a whole material's worth: its colours and its relief */
export const stuff = (THREE, name, o = {}) => ({ map: photo(THREE, name, o), normalMap: photo(THREE, name + '-n', { ...o, srgb: false }) });
/* the light of a sky, as numbers: from the photograph (kept as a small picture of its logarithm) or from anything painted */
export function envData(THREE, kind) { const p = pics.get('env-' + kind + '.png'); if (!p || !p.ok) return null; const c = document.createElement('canvas'), w = c.width = p.i.width, h = c.height = p.i.height, g = c.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true }); g.drawImage(p.i, 0, 0); const d = g.getImageData(0, 0, w, h).data, o = new Uint16Array(w * h * 4), H = THREE.DataUtils.toHalfFloat, one = H(1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (y * w + x) * 4, b = ((h - 1 - y) * w + x) * 4; for (let k = 0; k < 3; k++) o[b + k] = H((2 ** (d[a + k] / 25.5) - 1) / 8); o[b + 3] = one; } return { data: o, w, h }; }
export function canvasData(THREE, c, gain = 1) { const w = 256, h = 128, q = document.createElement('canvas'); q.width = w; q.height = h; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Uint16Array(w * h * 4), H = THREE.DataUtils.toHalfFloat, one = H(1), lin = new Float32Array(256).map((_, i) => ((i / 255) ** 2.2) * gain);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (y * w + x) * 4, b = ((h - 1 - y) * w + x) * 4; for (let k = 0; k < 3; k++) o[b + k] = H(lin[d[a + k]]); o[b + 3] = one; } return { data: o, w, h }; }
export function envTexture(THREE, D) { const t = new THREE.DataTexture(D.data, D.w, D.h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
/* another light in the same place: everything that mirrors it follows */
export const envSwap = (t, D) => { if (!D || t.image.data === D.data) return; t.dispose(); t.image.data = D.data; t.needsUpdate = true; };

/* ---- where the sun does not reach: worked out once from the houses (seen from above, with their heights), for each square half metre
   the height up to which it is in shade. After that one look at this picture tells any point in town if it is in the sun. ---- */
export function sunShade(THREE, { x0, x1, z0, z1, solids, sun, step = .7 }) {
  const W = Math.ceil((x1 - x0) / step), D = Math.ceil((z1 - z0) / step), H = new Float32Array(W * D), S = new Float32Array(W * D);
  for (const [a, b, c, d, t] of solids) { const i0 = Math.max(0, Math.round((a - x0) / step)), i1 = Math.min(W, Math.round((b - x0) / step)), j0 = Math.max(0, Math.round((c - z0) / step)), j1 = Math.min(D, Math.round((d - z0) / step)); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (H[j * W + i] < t) H[j * W + i] = t; }
  const l = Math.hypot(sun[0], sun[2]), dx = sun[0] / l, dz = sun[2] / l, rise = sun[1] / l * step; let top = 0; for (const s of solids) top = Math.max(top, s[4]); const n = Math.ceil(top / rise);
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { let m = 0; for (let k = 1; k <= n; k++) { const a = Math.round(i + dx * k), b = Math.round(j + dz * k); if (a < 0 || b < 0 || a >= W || b >= D) break; const v = H[b * W + a] - k * rise; if (v > m) m = v; } S[j * W + i] = m; }
  for (let pass = 0; pass < 2; pass++) { const Q = S.slice(); for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; S[k] = Q[k] * .36 + (Q[k - 1] + Q[k + 1] + Q[k - W] + Q[k + W]) * .16; } }   /* a shadow's edge is soft, and has no steps */
  const px = new Uint8Array(W * D); for (let i = 0; i < px.length; i++) px[i] = Math.min(255, S[i] * 2); const t = new THREE.DataTexture(px, W, D, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return { uShade: { value: t }, uShadeAt: { value: new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) }, uShadeOn: { value: 1 } }; }
/* vP: the point in the world; gives 1 in the sun, 0 in the shade */
export const SHADE = 'uniform sampler2D uShade;uniform vec4 uShadeAt;uniform float uShadeOn;float sunAt(vec3 p){vec2 q=(p.xz-uShadeAt.xy)*uShadeAt.zw;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1.;float s=texture2D(uShade,q).r*127.5;return 1.-smoothstep(-.15,.55,s-p.y)*uShadeOn;}';
