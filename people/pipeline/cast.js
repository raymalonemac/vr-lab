const B = (gender, age, muscle, weight, af, as) => ({ gender, age, muscle, weight, race: { african: af, asian: as, caucasian: Math.max(0, 1 - af - as) } });
const R = (body, tone, eyes, hair, hc, clothes, o = {}) => ({ version: 1, editor: 'AvatarEditor', name: '', body, skin: { tone, color: null }, eyes, face: o.face || {}, hair: { style: hair, color: hc }, eyebrows: o.brow || 'eyebrow001', eyebrowHeight: .8, moustache: o.moustache || null, beard: o.beard || null, glasses: o.glasses || null, hat: o.hat || null,
  outfit: clothes.outfit || null, top: clothes.top || null, bottom: clothes.bottom || null, shoes: clothes.shoes || 'shoes02', colors: clothes.colors || {}, makeup: { eyeshadow: { amount: o.eye || 0, color: '#6a5060' }, lips: { amount: o.lips || 0, color: '#b0404a' }, nails: { amount: 0, color: '#b0283a' } }, height: o.h || 1 });
const G = 'spamrakuen_sagerfrogs_glasses_0';
export const CAST = {
  m1: { r: R(B(1, .62, .5, .5, .05, .05), .1, 'blue', 'short01', '#3a281d', { outfit: 'male_elegantsuit01', shoes: 'shoes01' }) },
  m2: { r: R(B(1, .55, .6, .45, .1, .1), .15, 'brown', 'cortu_short_messy_hair', '#2a1c14', { outfit: 'male_casualsuit05' }, { beard: 'paint_stubble' }) },
  m3: { r: R(B(1, .58, .6, .55, .95, 0), .92, 'brown', 'short04', '#14100e', { top: 'kid_sweat', bottom: 'toigo_wool_pants', shoes: 'toigo_ankle_boots_male', colors: { top: '#c9b48a', bottom: '#3a3f4a' } }, { beard: 'paint_beard_short' }) },
  m4: { r: R(B(1, .86, .4, .62, 0, 0), .08, 'grey', 'short03', '#b8b4ae', { top: 'kid_sweat', bottom: 'toigo_wool_pants', shoes: 'shoes01', colors: { top: '#3f6a52', bottom: '#5a4a3a' } }, { beard: 'beard_short', glasses: G + '2' }) },
  m5: { r: R(B(1, .6, .6, .7, .3, .05), .4, 'brown', 'short02', '#2a1c14', { outfit: 'male_worksuit01', shoes: 'toigo_ankle_boots_male' }, { moustache: 'rehmanpolanski_moustache_viking' }) },
  m6: { r: R(B(1, .5, .5, .4, 0, .95), .2, 'brown', 'culturalibre_hair_05', '#17120f', { top: 'kid_hoodie', bottom: 'kid_joggers_droits', colors: { top: '#2f5f9a', bottom: '#2b2d33' } }) },
  f1: { r: R(B(0, .52, .5, .42, .05, .05), .1, 'lightblue', 'ponytail01', '#c4a36d', { top: 'kid_sweat', bottom: 'toigo_wool_pants', shoes: 'toigo_ankle_boots_female', colors: { top: '#e9e2d4', bottom: '#2a3448' } }, { lips: .4, eye: .25, brow: 'eyebrow006' }) },
  f2: { r: R(B(0, .6, .45, .45, .05, .8), .18, 'brown', 'bob02', '#17120f', { outfit: 'female_elegantsuit01', shoes: 'shoes04' }, { lips: .5, eye: .3, brow: 'eyebrow006' }) },
  f3: { r: R(B(0, .55, .5, .48, .95, 0), .9, 'brown', 'afro01', '#1a1310', { top: 'kid_hoodie', bottom: 'kid_joggers_droits', shoes: 'shoes02', colors: { top: '#c8473f', bottom: '#2a3a58' } }, { lips: .4, brow: 'eyebrow006' }) },
  f4: { r: R(B(0, .57, .5, .55, .1, .05), .2, 'green', 'long01', '#7a3a22', { outfit: 'female_casualsuit01', shoes: 'shoes02' }, { lips: .3, brow: 'eyebrow006', glasses: G + '3' }) },
  f5: { r: R(B(0, .84, .35, .62, 0, 0), .08, 'bluegreen', 'toigo_curled_under_bob', '#d8d4ce', { top: 'kid_sweat', bottom: 'toigo_long_full_skirt', shoes: 'shoes04', colors: { top: '#8a5a8c', bottom: '#3a3040' } }, { glasses: G + '4', lips: .3, brow: 'eyebrow006' }) },
  f6: { r: R(B(0, .54, .5, .46, .45, .1), .5, 'brown', 'cortu_strawberry_cloud_hair', '#2c1b12', { top: 'kid_sweat', bottom: 'kid_joggers_droits', colors: { top: '#e0a63a', bottom: '#44382e' } }, { lips: .35, brow: 'eyebrow006' }) },
  k1: { kid: 1, r: R(B(1, .12, .45, .5, .05, .05), .1, 'blue', 'cortu_short_messy_hair', '#8c6c45', { top: 'kid_hoodie', bottom: 'kid_joggers_droits', colors: { top: '#2aa36a', bottom: '#39424f' } }) },
  k2: { kid: 1, r: R(B(0, .12, .45, .48, .05, .05), .1, 'green', 'kid_couettes', '#5e4029', { top: 'kid_hoodie', bottom: 'kid_joggers_droits', colors: { top: '#e66aa8', bottom: '#5a4a8c' } }) },
  k3: { kid: 1, r: R(B(0, .12, .45, .5, .9, 0), .88, 'brown', 'kid_chignons', '#17110e', { outfit: 'kid_robe_etoiles' }) },
  k4: { kid: 1, r: R(B(1, .12, .45, .5, 0, .9), .2, 'brown', 'short03', '#17120f', { top: 'kid_sweat', bottom: 'kid_joggers_droits', colors: { top: '#e08a2a', bottom: '#2b3a5a' } }) },
  waiter: { gear: 'waiter', r: R(B(1, .56, .5, .45, .05, .05), .12, 'brown', 'short01', '#2a1c14', { outfit: 'male_elegantsuit01', shoes: 'shoes01' }, { beard: 'paint_stubble' }) },
  cop1: { gear: 'cop', r: R(B(1, .58, .65, .55, .05, .05), .12, 'blue', 'short04', '#3a281d', { outfit: 'male_casualsuit02', shoes: 'toigo_ankle_boots_male', colors: { outfit: '#4a5270' } }, { moustache: 'rehmanpolanski_moustache_viking' }) },
  cop2: { gear: 'cop', r: R(B(0, .55, .55, .48, .05, .05), .12, 'green', 'toigo_inverted_bob', '#5e4029', { outfit: 'male_casualsuit02', shoes: 'toigo_ankle_boots_male', colors: { outfit: '#4a5270' } }, { lips: .25, brow: 'eyebrow006' }) },
  cop3: { gear: 'cop', r: R(B(1, .6, .65, .6, .95, 0), .9, 'brown', 'short04', '#14100e', { outfit: 'male_casualsuit02', shoes: 'toigo_ankle_boots_male', colors: { outfit: '#4a5270' } }, { beard: 'paint_beard_short' }) },
};
