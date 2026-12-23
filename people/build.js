// People: realistic Second-Life-style avatars for the VR Lab.
// A recipe (body sliders, skin, eyes, hair, clothes...) becomes a VRM 1.0 avatar, built right here in the
// browser from CC0 MakeHuman parts. The fitting code and the parts come from Flemming Funch's
// VRM Avatar Maker (MIT code, CC0 assets: see LICENSE.vrm-avatar-maker and ASSETS.txt); this file is a
// trimmed, screen-free copy of its editor's build path.
//
//   const vrm = await makePerson(recipe)   // three-vrm VRM, standing on y = 0, facing +z
//   person(recipe) caches by recipe, so the same look is only built once per visit.
import * as THREE from "three";
import { GLTFLoader } from "../lib/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "./vendor/three-vrm.module.min.js";
import { fetchRetry, loadBase, morphBody, loadItem, fitItem, visibleBodyIndices, skinBucket, skinGender, ageYears } from "./lib/avatar-core.js";
import { fitRig, tPose, skinPositions, smoothNormals, encodeImage, writeVRM } from "./lib/vrm-export.js";
import { addHairSprings, springBoneExtension } from "./lib/springs.js";
import { skirtSkin } from "./lib/cloth.js";
import { addEva } from "./eva.js";
import { holdCan } from "../held-can.js";
import { addExtras } from "./extras.js";

export const A = new URL("./assets/", import.meta.url).href;
export { ageYears };
export const HAIR_COLORS = { Noir: "#1d1a18", "Brun foncé": "#3a281d", Brun: "#5e4029", Auburn: "#6f3420", Roux: "#9a4524",
  "Blond foncé": "#8c6c45", Blond: "#c4a36d", "Blond clair": "#ddc797", Gris: "#8e8a86", Blanc: "#e6e3de",
  Bleu: "#2f5fd0", Turquoise: "#1f9a94", Vert: "#3f9a3a", Mauve: "#7a3fb8", Rose: "#e05a9a", Argent: "#c8ccd4" };
export const SKIN_COLORS = { Vert: "#5fa85a", Turquoise: "#3fa3a0", Bleu: "#5a7fd0", Mauve: "#9a6ad0", Gris: "#9a9aa2", Or: "#d0a640", Rouge: "#c8584a" };
export const CLOTHES = ["outfit", "top", "bottom", "shoes"];
export const ITEM_SLOTS = ["hair", "eyebrows", "moustache", "beard", "glasses", "hat", ...CLOTHES];
const ALWAYS = ["eyes", "eyelashes01", "teeth_front", "tongue01"];
const INFLATE = { top: 0.05, outfit: 0.03, bottom: 0.02 };
const TONGUE_TINT = 0x7a5a5a;
const HAIR_SLOTS = { hair: 1, eyebrows: 0.8, moustache: 0.9, beard: 0.9 };
const cutoff = (slot) => (slot === "eyebrows" || slot === "eyelashes01" ? 0.3 : 0.5);

export const DEFAULT_RECIPE = {
  version: 1, editor: "AvatarEditor", name: "",
  body: { gender: 1, age: 0.5, muscle: 0.5, weight: 0.5, race: { african: 0.15, asian: 0.15, caucasian: 0.7 } },
  skin: { tone: 0.1, color: null }, eyes: "brown", face: {},
  hair: { style: "short02", color: "#3a281d" }, eyebrows: "eyebrow001", eyebrowHeight: 0.8,
  moustache: null, beard: null, glasses: null, hat: null,
  outfit: "male_casualsuit04", top: null, bottom: null, shoes: "shoes02",
  makeup: { eyeshadow: { amount: 0, color: "#7a5a8c" }, lips: { amount: 0, color: "#a8323e" }, nails: { amount: 0, color: "#b0283a" } },
  colors: {},  // ours: a free colour per clothing slot (top, bottom, outfit), e.g. { top: "#ff5fae" }
  height: 1,  // ours: overall scale on top of the body (children are also small by age)
};

let baseP = null;
/** The base body, catalog and fitting data (once). */
export const loadPeople = () => baseP ??= loadBase(A).then((base) => { base.loadMore().catch(() => {}); return base; });

let presetsP = null;
const loadAllPresets = () => presetsP ??= fetchRetry(A + "presets/presets.json").then((r) => r.json()).then((p) => p.presets);
/** Ready-made people. Some (the astronaut) are Ray's alone: pass { ray: true } to include them. */
export const loadPresets = ({ ray = false } = {}) => loadAllPresets().then((list) => list.filter((p) => ray || !p.rayOnly));
/** Is this catalog item reserved for Ray (the astronaut suit, boots and helmet)? */
export async function rayOnlyItem(slot, id) {
  const base = await loadPeople();
  return !!base.index.categories[slot]?.items.find((i) => i.id === id)?.rayOnly;
}

/** Fills in a recipe from anywhere (a friend, the relay, an old save) with this catalog's rules. */
/** `ray`: the person is Ray with his code. Anyone else loses Ray-only items (they fall back to the defaults). */
export async function cleanRecipe(found, { ray = false } = {}) {
  const base = await loadPeople(), index = base.index;
  const next = found && typeof found === "object" && !Array.isArray(found) ? structuredClone(found) : {};
  const merged = structuredClone(DEFAULT_RECIPE);
  for (const [k, v] of Object.entries(next)) if (k in merged) merged[k] = typeof v === "object" && v && !Array.isArray(v) ? { ...merged[k], ...v } : v;
  merged.makeup = { ...DEFAULT_RECIPE.makeup, ...(next.makeup ?? {}) };
  for (const k of ["gender", "age", "muscle", "weight"]) merged.body[k] = clamp01(+merged.body[k], DEFAULT_RECIPE.body[k]);
  merged.height = Math.min(1.15, Math.max(0.85, +merged.height || 1));
  for (const slot of ITEM_SLOTS) {
    if (!ray) {
      const id = slot === "hair" ? merged.hair?.style : merged[slot];
      if (id && index.categories[slot]?.items.find((i) => i.id === id)?.rayOnly) merged[slot] = slot === "hat" ? null : DEFAULT_RECIPE[slot];
    }
    const id = slot === "hair" ? merged.hair?.style : merged[slot];
    if (id && !index.categories[slot]?.items.some((i) => i.id === id)) {
      if (slot === "hair") merged.hair.style = DEFAULT_RECIPE.hair.style; else merged[slot] = DEFAULT_RECIPE[slot];
    }
  }
  if (!(merged.eyes in index.eyeColors)) merged.eyes = DEFAULT_RECIPE.eyes;
  if ((next.top || next.bottom) && !next.outfit) merged.outfit = null;
  if (merged.outfit) { merged.top = null; merged.bottom = null; }
  else { merged.top ??= index.categories.top.items[0].id; merged.bottom ??= index.categories.bottom.items[0].id; }
  return merged;
}
const clamp01 = (v, d) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

// ---- Images ------------------------------------------------------------------------------------
const bitmapCache = new Map();
const bitmap = (url) => {
  if (!bitmapCache.has(url)) {
    const job = fetchRetry(url).then((r) => r.blob()).then((b) => createImageBitmap(b));
    job.catch(() => bitmapCache.delete(url));
    bitmapCache.set(url, job);
  }
  return bitmapCache.get(url);
};
const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

function meanColor(image) {
  const d = image.data; let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  const hex = (v) => Math.round(v / Math.max(n, 1)).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

const maskCanvases = {};
function maskCanvas(name) {
  return maskCanvases[name] ??= (async () => {
    const img = await bitmap(`${A}masks/mask_${name}.png`);
    const c = canvasOf(img.width, img.height), ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < data.data.length; i += 4) { data.data[i + 3] = data.data[i]; data.data[i] = data.data[i + 1] = data.data[i + 2] = 255; }
    ctx.putImageData(data, 0, 0);
    return c;
  })();
}
let beardShade = null;
function beardShadeCanvas() {
  return beardShade ??= (async () => {
    const img = await bitmap(`${A}masks/mask_beard.png`);
    const c = canvasOf(img.width, img.height), ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height), d = data.data;
    for (let i = 0; i < d.length; i += 4) { const v = 255 * Math.min(1, 0.45 + 0.75 * d[i] / 255); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    ctx.putImageData(data, 0, 0);
    return c;
  })();
}

// ---- One build ---------------------------------------------------------------------------------
/** The recipe as a VRM file (ArrayBuffer). `texSize`: the most pixels a side for skin and clothes. */
export async function buildVRM(recipeIn, { texSize = 1024, ray = false } = {}) {
  const base = await loadPeople(), index = base.index;
  const recipe = await cleanRecipe(recipeIn, { ray });
  const paintOf = (slot, id) => id ? index.categories[slot]?.items.find((i) => i.id === id)?.paint ?? null : null;
  const isSkirt = (slot, id) => !!index.categories[slot]?.items.find((i) => i.id === id)?.skirt;
  const entryOf = (slot, id) => id ? index.categories[slot]?.items.find((i) => i.id === id) ?? null : null;
  const hat = entryOf("hat", recipe.hat), outfit = entryOf("outfit", recipe.outfit);
  const worn = new Map();

  // Items: fitted positions plus a texture canvas (hair-like ones recolored).
  const wanted = [...ALWAYS.map((s) => [s, s === "eyes" ? "low-poly" : s]),
    ...ITEM_SLOTS.map((s) => [s, s === "hair" ? recipe.hair.style : recipe[s]])
      .filter(([s, id]) => id && !paintOf(s, id) && !entryOf(s, id)?.proc && !(s === "hair" && hat?.hidesHair && !(hat.proc === "eva_helmet" && /^short/.test(id))))];  // made in three.js (eva.js), or under a helmet
  await Promise.all(wanted.map(async ([slot, id]) => {
    const item = await loadItem(base, id);
    const entry = { item, fitted: new Float32Array(item.info.vertexCount * 3) };
    const file = slot === "eyes" ? index.eyeColors[recipe.eyes] : item.info.texture;
    if (file) {
      const img = await bitmap(A + "textures/view/" + file);
      const size = Math.min(texSize, img.width);
      entry.canvas = canvasOf(size, Math.round(img.height * size / img.width));
      const ctx = entry.canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, entry.canvas.width, entry.canvas.height);
      entry.original = ctx.getImageData(0, 0, entry.canvas.width, entry.canvas.height);
    }
    worn.set(slot, entry);
  }));
  for (const slot of Object.keys(HAIR_SLOTS)) recolor(worn, recipe, slot);

  // Body shape and fitting (editor.js refit()).
  const current = morphBody(base, recipe.body, new Float32Array(base.N * 3), recipe.face);
  const bodySource = base.body.source;
  const normals = smoothNormals(current, bodySource, base.body.indices);
  let visibleBody = visibleBodyIndices(base, [...worn.values()].map((e) => e.item));
  for (const [slot, entry] of worn) {
    fitItem(entry.item, current, entry.fitted);
    if (slot === "eyebrows") raiseAlongSkin(entry, normals, recipe.eyebrowHeight / 10);
    const puff = entry.item.info.inflate ?? INFLATE[slot];  // bulky garments (the spacesuit) stand off the body
    if (puff) inflate(entry, puff);
  }
  if (worn.has("top") && worn.has("bottom")) tuck(worn.get("bottom"), worn.get("top"));
  let tucked = null;
  for (const slot of ["bottom", "outfit"]) {
    const e = worn.get(slot);
    if (e && worn.has("shoes") && !isSkirt(slot, e.item.id)) tucked = tuckIntoBoots(e, worn.get("shoes"), normals, current, bodySource) ?? tucked;
  }
  if (tucked) visibleBody = hideSkinInBoots(visibleBody, tucked, current, bodySource);
  hatHair(worn.get("hair"), worn.get("hat"));

  // Skin texture.
  const skin = canvasOf(texSize, texSize);
  await paintSkin(skin, recipe, index, worn, paintOf);
  if (outfit?.gloves) {  // the suit's gloves are painted over the hands of the skin
    const gl = await bitmap(A + "textures/view/eva_gloves.png");
    skin.getContext("2d").drawImage(gl, 0, 0, skin.width, skin.height);
  }

  // a colour of one's own on a garment (any garment; the white "toutes couleurs" ones take it truly)
  const clothTint = (slot, id) => { const c = CLOTHES.includes(slot) && (recipe.colors?.[slot] || index.categories[slot]?.items.find((i) => i.id === id)?.color); return c ? new THREE.Color(c).toArray().concat(1) : null; };
  // VRM (editor.js exportVRM()).
  const { heads, tails } = fitRig(base.rig, current);
  const matrices = tPose(base.rig, heads, tails);
  const bodyPosed = skinPositions(current, base.joints, base.weights, matrices);
  let lowest = Infinity;
  for (let r = 0; r < bodySource.length; r++) lowest = Math.min(lowest, bodyPosed[bodySource[r] * 3 + 1]);
  const u = base.unitsPerMeter;
  const toMeters = (a) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { o[i] = a[i] / u; o[i + 1] = (a[i + 1] - lowest) / u; o[i + 2] = a[i + 2] / u; } return o; };
  const bones = base.rig.bones.map((b, i) => {
    const h = heads[i].clone().applyMatrix4(matrices[i]);
    return { name: b.name, parent: b.parent, head: new THREE.Vector3(h.x / u, (h.y - lowest) / u, h.z / u) };
  });
  const bodyPos = toMeters(bodyPosed);
  const visibleIds = [...new Set(bodySource)];
  const meshes = [{ name: "body", positions: bodyPos, normals: smoothNormals(bodyPos, bodySource, visibleBody), source: bodySource,
    uv: base.body.uv, indices: visibleBody, joints: base.joints, weights: base.weights, morphs: base.faceShapes,
    image: await encodeImage(skin, { jpeg: true, maxSize: texSize }), alpha: "OPAQUE", doubleSided: false }];
  let springs = null;
  for (const [slot, e] of worn) {
    const it = e.item;
    const pos = toMeters(skinPositions(e.fitted, it.skin.joints, it.skin.weights, matrices));
    let sk = it.skin;
    if (slot === "hair") {
      springs = addHairSprings({ bones, hair: { positions: pos, joints: it.skin.joints, weights: it.skin.weights }, body: { positions: bodyPos, ids: visibleIds } });
      if (springs) sk = { joints: springs.joints, weights: springs.weights };
    }
    if (isSkirt(slot, it.id)) sk = skirtSkin({ bones, positions: pos, joints: sk.joints, weights: sk.weights });
    const cut = it.info.cutout;
    const image = e.canvas ? await encodeImage(e.canvas, { jpeg: !cut, maxSize: cut ? Math.min(1024, texSize) : texSize }) : null;
    meshes.push({ name: slot === "eyes" ? "eyes" : it.id, positions: pos, normals: smoothNormals(pos, it.source, it.indices), source: it.source,
      uv: it.uv, indices: it.indices, joints: sk.joints, weights: sk.weights, morphs: it.faceShapes,
      image, color: [0.95, 0.94, 0.91, 1], tint: slot === "tongue01" ? new THREE.Color(TONGUE_TINT).toArray().concat(1) : clothTint(slot, it.id),
      alpha: cut ? "MASK" : "OPAQUE", alphaCutoff: cutoff(slot), doubleSided: slot !== "teeth_front" && slot !== "tongue01" });
  }
  const meta = { name: recipe.name || "VR Lab", version: "1", authors: ["VR Lab (VRM Avatar Maker parts)"],
    copyrightInformation: "Made from CC0 MakeHuman assets", licenseUrl: "https://vrm.dev/licenses/1.0/", avatarPermission: "everyone",
    allowExcessivelyViolentUsage: false, allowExcessivelySexualUsage: false, commercialUsage: "personalNonProfit",
    allowPoliticalOrReligiousUsage: false, allowAntisocialOrHateUsage: false, creditNotation: "unnecessary",
    allowRedistribution: true, modification: "allowModificationRedistribution" };
  return writeVRM({ bones, humanoid: base.rig.humanoid, meshes, expressions: base.expressions, meta, recipe, generator: "AvatarEditor",
    springBone: springs ? springBoneExtension(bones, springs.springBone) : null });
}

function recolor(worn, recipe, slot) {
  const entry = worn.get(slot);
  if (!entry?.original) return;
  const ctx = entry.canvas.getContext("2d");
  const hair = worn.get("hair");
  const color = recipe.hair.color ?? (slot !== "hair" && hair?.original ? meanColor(hair.original) : null);
  if (!color) { ctx.putImageData(entry.original, 0, 0); return; }
  const src = entry.original.data, out = new ImageData(new Uint8ClampedArray(src), entry.original.width, entry.original.height);
  const target = new THREE.Color(color).multiplyScalar(HAIR_SLOTS[slot]);
  const [tr, tg, tb] = [target.r, target.g, target.b].map((c) => Math.pow(c, 1 / 2.2) * 255);
  let sum = 0, count = 0;
  for (let i = 0; i < src.length; i += 4) if (src[i + 3] > 128) { sum += 0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]; count++; }
  const mean = sum / Math.max(count, 1) || 1;
  for (let i = 0; i < src.length; i += 4) {
    const l = Math.pow((0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]) / mean, 0.85);
    out.data[i] = tr * l; out.data[i + 1] = tg * l; out.data[i + 2] = tb * l;
  }
  ctx.putImageData(out, 0, 0);
}

async function paintSkin(canvas, recipe, index, worn, paintOf) {
  const S = canvas.width, folder = "textures/view/";
  const layer = canvasOf(S, S);
  const bucket = skinBucket(recipe.body), gender = skinGender(recipe.body);
  const light = index.skins[`${bucket}_caucasian_${gender}`], dark = index.skins[`${bucket}_african_${gender}`];
  const [lightImg, darkImg] = await Promise.all([bitmap(A + folder + light.texture), bitmap(A + folder + dark.texture)]);
  const masks = {};
  for (const name of ["eyeshadow", "lips", "nails"]) if (recipe.makeup[name].amount > 0) masks[name] = await maskCanvas(name);
  const beardPaint = paintOf("beard", recipe.beard), beardMask = beardPaint ? await maskCanvas("beard") : null;
  const beardShading = beardPaint ? await beardShadeCanvas() : null;
  const ctx = canvas.getContext("2d");
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1; ctx.drawImage(lightImg, 0, 0, S, S);
  ctx.globalAlpha = recipe.skin.tone; ctx.drawImage(darkImg, 0, 0, S, S);
  const warm = Math.sin(Math.PI * recipe.skin.tone) * 0.45;
  if (warm > 0.005 && !recipe.skin.color) {
    ctx.globalAlpha = warm; ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "#c07548"; ctx.fillRect(0, 0, S, S);
    ctx.globalCompositeOperation = "source-over";
  }
  if (recipe.skin.color) {
    ctx.fillStyle = recipe.skin.color;
    ctx.globalAlpha = 0.9; ctx.globalCompositeOperation = "color"; ctx.fillRect(0, 0, S, S);
    ctx.globalAlpha = 0.25; ctx.globalCompositeOperation = "multiply"; ctx.fillRect(0, 0, S, S);
    ctx.globalCompositeOperation = "source-over";
  }
  const lctx = layer.getContext("2d");
  if (beardMask) {
    const own = worn.get("hair")?.original ?? worn.get("eyebrows")?.original;
    const hairColor = "#" + new THREE.Color(recipe.hair.color ?? (own ? meanColor(own) : "#3a2a1e")).getHexString();
    lctx.globalCompositeOperation = "source-over"; lctx.clearRect(0, 0, S, S);
    lctx.drawImage(beardMask, 0, 0, S, S);
    lctx.globalCompositeOperation = "source-in"; lctx.fillStyle = hairColor; lctx.fillRect(0, 0, S, S);
    lctx.globalCompositeOperation = "multiply"; lctx.drawImage(beardShading, 0, 0, S, S);
    lctx.globalCompositeOperation = "destination-in"; lctx.drawImage(beardMask, 0, 0, S, S);
    ctx.globalAlpha = beardPaint.amount; ctx.globalCompositeOperation = "source-over"; ctx.drawImage(layer, 0, 0);
    ctx.globalAlpha = beardPaint.amount * 0.3; ctx.globalCompositeOperation = "multiply"; ctx.drawImage(layer, 0, 0);
  }
  for (const [name, mask] of Object.entries(masks)) {
    const { amount, color } = recipe.makeup[name];
    lctx.globalCompositeOperation = "source-over"; lctx.clearRect(0, 0, S, S);
    lctx.drawImage(mask, 0, 0, S, S);
    lctx.globalCompositeOperation = "source-in"; lctx.fillStyle = color; lctx.fillRect(0, 0, S, S);
    ctx.globalAlpha = amount; ctx.globalCompositeOperation = "color"; ctx.drawImage(layer, 0, 0);
    ctx.globalAlpha = amount * 0.55; ctx.globalCompositeOperation = "multiply"; ctx.drawImage(layer, 0, 0);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
}

// ---- Fitting helpers (editor.js, unchanged in substance) ---------------------------------------
function hatHair(hair, hat) {
  if (!hair || !hat) return;
  const H = hat.fitted, n = H.length / 3, SECTORS = 24, LEVELS = 8, BAND = 0.06;
  let cx = 0, cz = 0, top = -Infinity;
  for (let i = 0; i < n; i++) { cx += H[i * 3]; cz += H[i * 3 + 2]; top = Math.max(top, H[i * 3 + 1]); }
  cx /= n; cz /= n;
  const sector = (x, z) => ((Math.round(Math.atan2(x - cx, z - cz) / (2 * Math.PI) * SECTORS) % SECTORS) + SECTORS) % SECTORS;
  const brim = new Float32Array(SECTORS).fill(Infinity);
  for (let i = 0; i < n; i++) { const s = sector(H[i * 3], H[i * 3 + 2]); brim[s] = Math.min(brim[s], H[i * 3 + 1]); }
  const lowest = Math.min(...brim.filter(isFinite));
  for (let s = 0; s < SECTORS; s++) if (!isFinite(brim[s])) brim[s] = lowest;
  const level = (s, y) => Math.min(LEVELS - 1, Math.max(0, Math.floor((y - brim[s]) / (top - brim[s]) * LEVELS)));
  const radius = new Float32Array(SECTORS * LEVELS).fill(Infinity);
  for (let i = 0; i < n; i++) {
    const x = H[i * 3], y = H[i * 3 + 1], z = H[i * 3 + 2], s = sector(x, z);
    if (y < brim[s] + 0.15 * (top - brim[s])) continue;
    const k = s * LEVELS + level(s, y);
    radius[k] = Math.min(radius[k], Math.hypot(x - cx, z - cz));
  }
  for (let s = 0; s < SECTORS; s++) {
    for (let l = LEVELS - 2; l >= 0; l--) if (!isFinite(radius[s * LEVELS + l])) radius[s * LEVELS + l] = radius[s * LEVELS + l + 1];
    for (let l = 1; l < LEVELS; l++) if (!isFinite(radius[s * LEVELS + l])) radius[s * LEVELS + l] = radius[s * LEVELS + l - 1];
  }
  const F = hair.fitted;
  for (let v = 0; v < F.length / 3; v++) {
    const x = F[v * 3], z = F[v * 3 + 2], s = sector(x, z);
    let y = F[v * 3 + 1];
    const w = Math.min(1, Math.max(0, (y - (brim[s] - BAND)) / BAND));
    if (!w) continue;
    if (y > top - 0.3) { y -= w * (y - (top - 0.3)); F[v * 3 + 1] = y; }
    const r = Math.hypot(x - cx, z - cz), limit = 0.88 * radius[s * LEVELS + level(s, y)];
    if (isFinite(limit) && r > limit) { const k = 1 - w * (1 - limit / r); F[v * 3] = cx + (x - cx) * k; F[v * 3 + 2] = cz + (z - cz) * k; }
  }
}

function raiseAlongSkin(entry, normals, h) {
  if (!h) return;
  const { refs, weights } = entry.item, f = entry.fitted;
  for (let v = 0; v < entry.item.info.vertexCount; v++) {
    let nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 3; k++) {
      const w = weights[v * 3 + k], r = refs[v * 3 + k] * 3;
      nx += w * normals[r]; ny += w * normals[r + 1]; nz += w * normals[r + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const tx = -ny * nx, ty = 1 - ny * ny, tz = -ny * nz, tl = Math.hypot(tx, ty, tz) || 1;
    f[v * 3] += h * tx / tl; f[v * 3 + 1] += h * ty / tl; f[v * 3 + 2] += h * tz / tl;
  }
}

function tuck(bottom, top) {
  let hem = Infinity;
  for (let i = 1; i < top.fitted.length; i += 3) hem = Math.min(hem, top.fitted[i]);
  hem += 0.05;
  const f = bottom.fitted, n = smoothNormals(f, bottom.item.source, bottom.item.indices);
  for (let v = 0; v < f.length / 3; v++) {
    const t = Math.min(1, Math.max(0, (f[v * 3 + 1] - hem) / 0.15));
    if (t > 0) for (let k = 0; k < 3; k++) f[v * 3 + k] -= n[v * 3 + k] * 0.1 * t * t * (3 - 2 * t);
  }
}

const BOOT_TALL = 2.2;
function tuckIntoBoots(garment, boots, normals, current, bodySource) {
  const b = boots.fitted, f = garment.fitted;
  let lowest = Infinity;
  for (let i = 1; i < b.length; i += 3) lowest = Math.min(lowest, b[i]);
  const top = [-Infinity, -Infinity];
  for (let i = 0; i < b.length; i += 3) { const s = b[i] < 0 ? 0 : 1; top[s] = Math.max(top[s], b[i + 1]); }
  if (Math.max(top[0], top[1]) - lowest < BOOT_TALL) return null;
  const reaches = [false, false];
  for (let i = 0; i < f.length; i += 3) { const s = f[i] < 0 ? 0 : 1; if (f[i + 1] < top[s]) reaches[s] = true; }
  if (!reaches[0]) top[0] = -Infinity;
  if (!reaches[1]) top[1] = -Infinity;
  if (!reaches[0] && !reaches[1]) return null;
  const ABOVE = 0.7, FULL = 0.2, DEEP = 0.3, CELL = 0.8, OFF = 0.06, UNDER = -0.15;
  const legSkin = [...new Set(bodySource)];
  const grid = new Map(), key = (x, y, z) => `${x},${y},${z}`, cell = (v) => Math.floor(v / CELL);
  const reach = Math.max(top[0], top[1]) + ABOVE + CELL;
  for (const v of legSkin) {
    const y = current[v * 3 + 1];
    if (y > reach) continue;
    const k = key(cell(current[v * 3]), cell(y), cell(current[v * 3 + 2]));
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(v);
  }
  for (let i = 0; i < f.length; i += 3) {
    const x = f[i], y = f[i + 1], z = f[i + 2], side = x < 0 ? 0 : 1, t = top[side];
    if (y > t + ABOVE) continue;
    let best = -1, bestD = Infinity;
    const cx = cell(x), cy = cell(y), cz = cell(z);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      for (const v of grid.get(key(cx + dx, cy + dy, cz + dz)) ?? []) {
        if ((current[v * 3] < 0 ? 0 : 1) !== side) continue;
        const d = (current[v * 3] - x) ** 2 + (current[v * 3 + 1] - y) ** 2 + (current[v * 3 + 2] - z) ** 2;
        if (d < bestD) { bestD = d; best = v; }
      }
    }
    if (best < 0) continue;
    const w0 = y <= t + FULL ? 1 : 1 - (y - t - FULL) / (ABOVE - FULL), w = w0 * w0 * (3 - 2 * w0);
    const off = y < t - DEEP ? UNDER : OFF + 0.12 * Math.min(1, Math.max(0, (y - t + 0.2) / 0.6));
    for (let k = 0; k < 3; k++) f[i + k] += (current[best * 3 + k] + normals[best * 3 + k] * off - f[i + k]) * w;
  }
  return top.map((t) => t + ABOVE);
}

function hideSkinInBoots(visibleBody, below, current, bodySource) {
  const keep = [];
  for (let t = 0; t < visibleBody.length; t += 3) {
    let inside = true;
    for (let c = 0; c < 3 && inside; c++) {
      const v = bodySource[visibleBody[t + c]];
      inside = current[v * 3 + 1] < below[current[v * 3] < 0 ? 0 : 1];
    }
    if (!inside) keep.push(visibleBody[t], visibleBody[t + 1], visibleBody[t + 2]);
  }
  return Uint32Array.from(keep);
}

function inflate(entry, d) {
  const n = smoothNormals(entry.fitted, entry.item.source, entry.item.indices), f = entry.fitted;
  for (let i = 0; i < f.length; i++) f[i] += n[i] * d;
}

// ---- Loading as a person -----------------------------------------------------------------------
const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

/** A VRM buffer as a three-vrm avatar (arms down, feet on y = 0, facing +z). */
export async function loadVRM(buffer) {
  const gltf = await loader.parseAsync(buffer, "");
  const vrm = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices(vrm.scene);
  VRMUtils.combineSkeletons(vrm.scene);
  VRMUtils.rotateVRM0(vrm);
  vrm.scene.traverse((o) => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = false; } });
  return vrm;
}

const built = new Map();  // recipe json -> Promise<ArrayBuffer>
/** A new avatar for the recipe (the build is cached: a second person with the same look is quick). */
/** opts.ray: true only for Ray with his code (Ray-only items, like the astronaut suit, stay on). */
export async function makePerson(recipeIn, opts = {}) {
  const recipe = await cleanRecipe(recipeIn, { ray: !!opts.ray });
  const key = JSON.stringify(recipe) + "|" + (opts.texSize ?? 1024);
  if (!built.has(key)) {
    const job = buildVRM(recipe, opts);
    job.catch(() => built.delete(key));
    built.set(key, job);
    if (built.size > 12) built.delete(built.keys().next().value);
  }
  const vrm = await loadVRM((await built.get(key)).slice(0));
  const base = await loadPeople(), entry = (slot, id) => base.index.categories[slot]?.items.find((i) => i.id === id);
  const helmet = entry("hat", recipe?.hat)?.proc === "eva_helmet", pack = !!entry("outfit", recipe?.outfit)?.eva;
  if (helmet || pack) addEva(THREE, vrm, { helmet, pack });
  if (helmet && opts.can !== false && !(recipeIn && recipeIn.nocan)) holdCan(THREE, vrm);   // Ray's can, in the astronaut's left hand, unless he has put it down (my-person.js canOff)
  // wings, ears, tails, tiaras, hair pieces: named by what is worn (extras.js)
  const extras = [...new Set(["outfit", "top", "bottom", "hat", "hair"].flatMap((s) => entry(s, s === "hair" ? recipe?.hair?.style : recipe?.[s])?.extras ?? []))];
  if (extras.length) addExtras(THREE, vrm, extras, { hair: recipe?.hair?.color || "#3a281d",
    colors: Object.fromEntries(["top", "bottom"].map((s) => [s, recipe?.colors?.[s] || entry(s, recipe?.[s])?.color || "#888888"])) });
  const h = recipe?.height ?? 1;
  if (h !== 1) vrm.scene.scale.setScalar(h);
  return vrm;
}

export function disposePerson(vrm) { if (vrm) VRMUtils.deepDispose(vrm.scene); }
