#!/usr/bin/env python3
"""Children's wardrobe: dresses, pop-star dresses, T-shirts and costumes, made by repainting the
catalog's CC0 garments (same meshes, new textures of our own) and by naming three.js extras
(wings, ears, tails, tiaras, hair pieces: people/extras.js). Run from people/: python3 pipeline/paint_kids.py"""
import json, shutil, colorsys
import numpy as np
from PIL import Image

A = 'assets/'
S = 1024
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
rng = np.random.default_rng(7)

def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def cell(sp, ox=0.0, oy=0.0):
    row = np.floor(yy / sp)
    return ((xx + (row % 2) * sp / 2 + ox) % sp) / sp * 2 - 1, ((yy + oy) % sp) / sp * 2 - 1
def dots(sp=64, r=.42): u, v = cell(sp); return np.clip((r - np.hypot(u, v)) * sp / 3, 0, 1)
def hearts(sp=96, k=.55):
    u, v = cell(sp); x, y = u / k, -v / k + .25
    return (((x * x + y * y - 1) ** 3 - x * x * y ** 3) < 0).astype(np.float32)
def stars(sp=96, k=.62):
    u, v = cell(sp); r = np.hypot(u, v); t = np.arctan2(u, -v)
    return (r < k * (.42 + .58 * np.abs(np.cos(2.5 * t)) ** 2.2)).astype(np.float32)
def stripes(w=48, diag=False): c = (xx + yy if diag else yy); return ((c // w) % 2).astype(np.float32)
def flowers(sp=110):
    u, v = cell(sp); r = np.hypot(u, v); t = np.arctan2(u, v)
    return (r < .28 + .3 * np.abs(np.cos(2.5 * t))).astype(np.float32), (r < .17).astype(np.float32)
def scales(sp=44): u, v = cell(sp); return np.clip(1.15 - np.hypot(u, v + .6) * 1.0, 0, 1) ** .6
def sparkle(n=2600, big=140):
    m = np.zeros((S, S), np.float32)
    m[rng.integers(0, S, n), rng.integers(0, S, n)] = 1
    for x, y in zip(rng.integers(4, S - 4, big), rng.integers(4, S - 4, big)):
        m[y - 3:y + 4, x] = 1; m[y, x - 3:x + 4] = 1; m[y - 1:y + 2, x - 1:x + 2] = 1
    return m
def rainbow(scale=1.0, pastel=.45, diag=True):
    h = ((xx * (.6 if diag else 0) + yy) / S * scale) % 1
    out = np.zeros((S, S, 3), np.float32)
    for i in range(6):
        m = (np.floor(h * 6) == i)
        out[m] = np.array(colorsys.hsv_to_rgb(i / 6, 1 - pastel, 1), np.float32)
    return out
def ombre(c1, c2): t = (yy / S)[..., None]; return hexc(c1) * (1 - t) + hexc(c2) * t

def paint(base, new, color, pattern=None, glitter=0.0, gamma=.75, flat=0):
    """color: '#hex' or an HxWx3 array. pattern: list of (mask, '#hex'). The cloth's own folds stay as shading."""
    im = Image.open(A + 'textures/view/' + base + '.jpg').convert('L').resize((S, S))
    if flat:
        from PIL import ImageFilter
        im = im.filter(ImageFilter.GaussianBlur(flat))   # a printed cloth becomes plain: only the big folds stay
    g = np.asarray(im, np.float32) / 255
    L = np.clip(g / max(1e-3, np.percentile(g, 92)), 0, 1.12) ** gamma
    col = np.broadcast_to(hexc(color), (S, S, 3)).copy() if isinstance(color, str) else color.copy()
    for m, c in (pattern or []):
        col = col * (1 - m[..., None]) + hexc(c) * m[..., None]
    out = col * (.28 + .72 * L[..., None])
    if glitter: out = np.clip(out + sparkle()[..., None] * glitter * (.4 + .6 * L[..., None]), 0, 1)
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(A + 'textures/view/' + new + '.jpg', quality=88)
    Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)).resize((512, 512)).crop((128, 128, 384, 384)).save(A + 'thumbs/' + new + '.webp', quality=80)

index = json.load(open(A + 'index.json'))
def entry(slot, id): return next(i for i in index['categories'][slot]['items'] if i['id'] == id)
def drop(slot, pred): index['categories'][slot]['items'] = [i for i in index['categories'][slot]['items'] if not pred(i)]
for s in ('outfit', 'top', 'bottom', 'hat', 'hair'): drop(s, lambda i: i['id'].startswith('kid_'))

def garment(slot, base, new, label, color, pattern=None, glitter=0.0, extras=None, puff=None, flat=0, **more):
    new = 'kid_' + new
    paint(base, new, color, pattern, glitter, flat=flat)
    info = json.load(open(A + 'items/' + base + '.json')); info['name'] = new; info['texture'] = new + '.jpg'
    if puff: info['inflate'] = puff
    json.dump(info, open(A + 'items/' + new + '.json', 'w'))
    shutil.copy(A + 'items/' + base + '.bin.gz', A + 'items/' + new + '.bin.gz')
    e = {'id': new, 'label': label, 'triangles': entry(slot, base)['triangles'], 'thumb': True, 'kid': True, **more}
    if entry(slot, base).get('skirt'): e['skirt'] = True
    if extras: e['extras'] = extras
    if 'dye' in e: e['color'] = e.pop('dye')
    index['categories'][slot]['items'].append(e)

SHIFT, FULL, LACE, TIER, KEY = ('toigo_shift_dress', 'toigo_camisole_dress_with_full_skirt', 'toigo_bodice_dress_with_lace_ruffle_skirt',
                                'toigo_dress_with_tiered_skirt', 'toigo_keyhole_neck_dress')
fl, fc = flowers()
# ---- pop-star dresses: pastel, sparkly, the kind worn on stage ----
garment('outfit', TIER, 'pop_lilas', 'Pop star lilas', '#c9a7f0', glitter=.9)
garment('outfit', LACE, 'pop_rose', 'Pop star rose bonbon', '#ff8fc4', glitter=.9)
garment('outfit', SHIFT, 'pop_argent', 'Pop star argent', '#d5d9e2', [(stripes(6), '#eef1f6')], glitter=1)
garment('outfit', FULL, 'pop_noir', 'Pop star noir et rose', '#1b1820', [(hearts(120, .4), '#ff5fae')], glitter=.8)
garment('outfit', KEY, 'pop_holo', 'Pop star holographique', rainbow(2.2, .55), glitter=.9)
garment('outfit', TIER, 'pop_blanc', 'Pop star blanc nacré', ombre('#ffffff', '#ffd9ee'), glitter=.8)
garment('outfit', SHIFT, 'pop_or', 'Pop star doré', '#e9c46a', [(dots(18, .5), '#f7dc8f')], glitter=1)
garment('outfit', LACE, 'pop_bleu', 'Pop star bleu ciel', ombre('#bfe6ff', '#8c9cff'), glitter=.9)
# ---- everyday dresses ----
garment('outfit', FULL, 'robe_pois', 'Robe à pois', '#ff6f91', [(dots(72, .4), '#ffffff')])
garment('outfit', FULL, 'robe_pois_bleu', 'Robe à pois bleue', '#3f7fd6', [(dots(72, .4), '#ffffff')])
garment('outfit', SHIFT, 'robe_coeurs', 'Robe à cœurs', '#fff0f5', [(hearts(), '#ff4f8b')])
garment('outfit', SHIFT, 'robe_etoiles', 'Robe étoilée', '#2b2f77', [(stars(), '#ffd84d')])
garment('outfit', TIER, 'robe_arcenciel', 'Robe arc-en-ciel', rainbow(1.0, .35, False))
garment('outfit', KEY, 'robe_fleurs', 'Robe fleurie', '#fff7d6', [(fl, '#ff7aa8'), (fc, '#ffd23f')])
garment('outfit', KEY, 'robe_fleurs_bleu', 'Robe fleurie bleue', '#cfeaff', [(fl, '#ffffff'), (fc, '#ffb300')])
garment('outfit', LACE, 'robe_menthe', 'Robe menthe', '#9fe3c4', [(stripes(40), '#c9f2df')])
garment('outfit', TIER, 'robe_soleil', 'Robe soleil', ombre('#ffe066', '#ff9a3c'))
garment('outfit', FULL, 'robe_mariniere', 'Robe marinière', '#ffffff', [(stripes(36), '#22407a')])
garment('outfit', SHIFT, 'robe_cerise', 'Robe cerise', '#e63946', [(dots(96, .22), '#ffffff')])
garment('outfit', LACE, 'robe_violette', 'Robe violette', ombre('#b388eb', '#7b4bc4'), [(stars(140, .4), '#f1e3ff')])
garment('outfit', KEY, 'robe_turquoise', 'Robe turquoise', '#2ec4b6', [(stripes(30, True), '#7fe0d6')])
garment('outfit', TIER, 'robe_barbe_a_papa', 'Robe barbe à papa', ombre('#ffb3d9', '#a8d8ff'))
# ---- costumes ----
garment('outfit', TIER, 'fee', 'Fée des bois', ombre('#b9f18c', '#3fae6b'), glitter=.7, extras=['wings_fairy'])
garment('outfit', LACE, 'fee_rose', 'Fée rose', ombre('#ffd1ea', '#ff7ac3'), glitter=.8, extras=['wings_fairy_pink'])
garment('outfit', FULL, 'papillon', 'Papillon', ombre('#ffb347', '#ff5e62'), [(dots(110, .3), '#2b1b3d')], extras=['wings_butterfly'])
garment('outfit', FULL, 'princesse', 'Princesse rose', '#ff9ecb', [(stars(150, .35), '#ffe9a8')], glitter=.7, extras=['tiara'])
garment('outfit', TIER, 'princesse_bleue', 'Princesse des glaces', ombre('#e8fbff', '#6fc3ff'), glitter=1, extras=['tiara_silver'])
garment('outfit', 'male_worksuit01', 'licorne', 'Licorne', rainbow(1.6, .72), glitter=.5, extras=['unicorn', 'tail_rainbow'])
garment('outfit', 'male_worksuit01', 'dino', 'Dinosaure', '#4caf50', [(scales(), '#2e7d32')], extras=['dino'])
garment('outfit', 'male_worksuit01', 'chat', 'Chat noir', '#2a2a30', extras=['cat', 'tail_cat'])
garment('outfit', 'male_worksuit01', 'lapin', 'Lapin', '#f4f1ee', extras=['bunny'])
garment('outfit', 'male_worksuit01', 'tigre', 'Tigre', '#f79a2e', [(stripes(26, True), '#2b1a0c')], extras=['cat_orange', 'tail_tiger'])
garment('outfit', 'culturalibre_hero_suit_1', 'heros_rouge', 'Super-héros rouge', '#d62828', [(stars(300, .5), '#ffd84d')], extras=['cape_blue'])
garment('outfit', 'culturalibre_hero_suit_2', 'heros_bleu', 'Super-héros bleu', '#1d5fd6', [(stripes(200), '#174aa8')], extras=['cape_red'])
garment('outfit', 'culturalibre_heroine_suit_2', 'heroine_rose', 'Super-héroïne rose', '#ff4fa3', [(stars(260, .45), '#ffffff')], glitter=.4, extras=['cape_purple'])
garment('outfit', 'culturalibre_heroine_suit_2', 'heroine_violette', 'Super-héroïne violette', '#7b4bc4', [(stars(260, .45), '#ffd84d')], extras=['cape_gold'])
garment('outfit', 'culturalibre_hero_suit_3', 'ninja', 'Ninja', '#17181c', [(stripes(180), '#23252b')])
garment('outfit', 'ours_wizard_robe', 'magicien', 'Apprenti magicien', '#2b2f77', [(stars(120, .5), '#ffd84d')], glitter=.4)
# ---- T-shirts ----
for base, tag in (('elvs_crude_t-shirt_male', 'g'), ('joepal_crude_t-shirt_female', 'f')):
    garment('top', base, 'tee_etoiles_' + tag, 'T-shirt étoiles', '#1f3c88', [(stars(110), '#ffd84d')])
    garment('top', base, 'tee_rayures_' + tag, 'T-shirt rayé', '#ffffff', [(stripes(40), '#e63946')])
    garment('top', base, 'tee_arcenciel_' + tag, 'T-shirt arc-en-ciel', rainbow(1.2, .3, False))
    garment('top', base, 'tee_dino_' + tag, 'T-shirt dino', '#8bd450', [(scales(60), '#4caf50')])
    garment('top', base, 'tee_coeurs_' + tag, 'T-shirt cœurs', '#ffd1e3', [(hearts(110), '#ff4f8b')])
    garment('top', base, 'tee_fusee_' + tag, 'T-shirt galaxie', ombre('#1b1b4b', '#6a2c91'), [(dots(90, .08), '#ffffff')], glitter=.6)

# ---- hoodies and joggers: loose, thick, white cloth that takes any colour (recipe.colors) ----
garment('top', 'toigo_fisherman_sweater', 'hoodie', 'Hoodie (toutes couleurs)', '#f4f4f4', puff=.14, extras=['hood'], tintable=True, dye='#8f99a6')
garment('top', 'toigo_fisherman_sweater', 'sweat', 'Sweat ample (toutes couleurs)', '#f4f4f4', puff=.12, tintable=True, dye='#e85d75')
garment('bottom', 'toigo_harem_pants', 'joggers', 'Joggers épais (toutes couleurs)', '#f4f4f4', puff=.13, flat=14, extras=['cuffs'], tintable=True, dye='#5b6472')
garment('bottom', 'toigo_wool_pants', 'joggers_droits', 'Joggers droits (toutes couleurs)', '#f4f4f4', puff=.11, extras=['cuffs'], tintable=True, dye='#2f3542')
# ---- things made in three.js: hats and hair pieces ----
def proc(slot, id, label, icon, extras, **more):
    index['categories'][slot]['items'].append({'id': 'kid_' + id, 'label': label, 'thumb': False, 'icon': icon, 'kid': True, 'extras': extras, **more})
proc('hat', 'serre_licorne', 'Serre-tête licorne', '🦄', ['unicorn'], proc='extra')
proc('hat', 'oreilles_chat', 'Oreilles de chat', '🐱', ['cat'], proc='extra')
proc('hat', 'oreilles_lapin', 'Oreilles de lapin', '🐰', ['bunny'], proc='extra')
proc('hat', 'diademe', 'Diadème', '👑', ['tiara'], proc='extra')
proc('hat', 'noeud', 'Gros nœud', '🎀', ['bow'], proc='extra')
proc('hat', 'fleurs', 'Couronne de fleurs', '🌸', ['flowers'], proc='extra')
def hair(id, label, icon, base, extras):
    new = 'kid_' + id
    info = json.load(open(A + 'items/' + base + '.json')); info['name'] = new
    json.dump(info, open(A + 'items/' + new + '.json', 'w'))
    shutil.copy(A + 'items/' + base + '.bin.gz', A + 'items/' + new + '.bin.gz')
    index['categories']['hair']['items'].append({'id': new, 'label': label, 'thumb': False, 'icon': icon, 'kid': True, 'extras': extras, 'triangles': entry('hair', base)['triangles']})
hair('queue_haute', 'Queue-de-cheval haute', '🎤', 'short03', ['pony_high'])
hair('queue_haute_longue', 'Queue haute très longue', '✨', 'short03', ['pony_high_long'])
hair('couettes', 'Couettes', '👧', 'short03', ['pigtails'])
hair('couettes_hautes', 'Couettes hautes', '🎀', 'short03', ['pigtails_high'])
hair('chignons', 'Deux chignons', '🐼', 'short03', ['buns'])
hair('chignons_meches', 'Chignons et mèches', '💫', 'bob02', ['buns'])
hair('tresses', 'Deux tresses', '🌾', 'short03', ['braids'])
hair('demi_queue', 'Demi-queue', '🌟', 'long01', ['pony_half'])
hair('chignon_danse', 'Chignon de danseuse', '🩰', 'short03', ['bun_top'])
json.dump(index, open(A + 'index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v['items']) for k, v in index['categories'].items()})
