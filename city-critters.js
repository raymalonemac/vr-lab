/* ---------------------------------------------------------------------------
   THE FARM AND FIELD ANIMALS (Dec 2026), each a list of [shape, colour] parts,
   standing on y = 0 and facing +x, to be merged into one mesh by whoever asks:
   a doe, a sheep, a cow. Looked at from close by, so each has its head, ears,
   eyes, muzzle, four jointed legs with hooves, a tail, and a coat in two tones.
   --------------------------------------------------------------------------- */
const P = Math.PI;
export function critters(THREE) {
  const sph = (r, sx, sy, sz, x, y, z, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z);
  const limb = (r0, r1, x0, y0, z0, x1, y1, z1, n = 5) => { const d = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); };
  const leg = (o, x, z, top, knee, r, coat, hoof, back) => { o.push([limb(r * 1.5, r, x, top, z, x + (back ? -.05 : .02), knee, z), coat], [limb(r, r * .8, x + (back ? -.05 : .02), knee, z, x + (back ? .02 : 0), .07, z), coat], [limb(r * .95, r * 1.05, x + (back ? .02 : 0), .07, z, x + (back ? .03 : .01), 0, z), hoof]); };
  const deer = () => { const c = '#9c6c40', b = '#d9c6a6', d = '#3a2a1e', w = '#f4efe6', o = [];
    o.push([sph(.3, 1.75, 1, .82, 0, 1.02, 0, 10, 7), c], [sph(.27, 1.1, 1.05, .85, .36, 1.06, 0), c], [sph(.29, 1.05, 1.08, .9, -.36, 1.04, 0), c], [sph(.24, 1.9, .6, .7, 0, .84, 0), b], [sph(.14, .7, 1, 1.1, -.6, 1.08, 0, 6, 5), w]);
    o.push([limb(.17, .1, .5, 1.12, 0, .8, 1.6, 0, 7), c], [limb(.1, .07, .52, 1.0, 0, .76, 1.45, 0, 5), b], [sph(.115, 1.45, 1, .95, .9, 1.68, 0), c], [sph(.07, 1.5, .9, .9, 1.05, 1.63, 0, 7, 5), b], [sph(.028, 1, 1, 1.2, 1.15, 1.65, 0, 5, 4), d]);
    for (const s of [-1, 1]) { o.push([sph(.022, 1, 1, 1, .95, 1.73, s * .1, 5, 4), d], [new THREE.SphereGeometry(.085, 6, 5).scale(.45, 1.5, .8).rotateX(s * .55).rotateZ(.35).translate(.78, 1.84, s * .13), c], [new THREE.SphereGeometry(.05, 5, 4).scale(.3, 1.4, .7).rotateX(s * .55).rotateZ(.35).translate(.795, 1.84, s * .135), '#e8c8b8']); leg(o, .42, s * .13, .92, .5, .034, c, d, false); leg(o, -.42, s * .14, .95, .52, .036, c, d, true); }
    o.push([sph(.06, .8, 1.4, .8, -.66, 1.16, 0, 5, 4), w]); return o; };
  const sheep = dark => { const wool = dark ? '#4c4138' : '#efeadf', wool2 = dark ? '#40362e' : '#e2dccf', f = '#2a2420', o = [];
    for (const [x, y, z, r] of [[0, .62, 0, .3], [.26, .64, .1, .22], [.26, .64, -.1, .22], [-.26, .63, .1, .23], [-.26, .63, -.1, .23], [0, .78, .12, .2], [0, .78, -.12, .2], [.12, .5, 0, .22], [-.14, .5, 0, .22], [.36, .72, 0, .16]]) o.push([sph(r, 1.1, 1, 1, x, y, z, 7, 5), (x * 10 + z * 10 | 0) % 2 ? wool2 : wool]);
    o.push([limb(.1, .08, .4, .72, 0, .52, .82, 0, 6), f], [sph(.1, 1.5, 1, .9, .6, .84, 0), f], [sph(.06, 1.2, .9, .9, .72, .8, 0, 6, 5), '#3a322c'], [sph(.11, .9, .5, 1, .5, .93, 0, 7, 4), wool]);
    for (const s of [-1, 1]) { o.push([sph(.016, 1, 1, 1, .64, .88, s * .075, 5, 4), '#0c0a08'], [new THREE.SphereGeometry(.06, 6, 4).scale(.5, .45, 1.4).rotateX(s * -.3).translate(.5, .86, s * .13), f]); leg(o, .24, s * .11, .5, .26, .024, f, '#141210', false); leg(o, -.26, s * .12, .5, .27, .025, f, '#141210', true); }
    o.push([sph(.07, .8, 1.3, .8, -.44, .62, 0, 5, 4), wool]); return o; };
  const cow = (brown, lie) => { const c = brown ? '#8c5a36' : '#f2efe8', p = brown ? '#6c4226' : '#1c1a1a', pink = '#e6b4a6', h = '#2a2420', o = [], Y = lie ? -.62 : 0;
    o.push([sph(.46, 1.75, 1, .92, 0, 1.12 + Y, 0, 11, 8), c], [sph(.42, 1, 1.05, .95, .5, 1.16 + Y, 0, 9, 7), c], [sph(.44, 1, 1.05, 1, -.5, 1.14 + Y, 0, 9, 7), c]);
    for (const [x, y, z, r, sx] of [[.1, 1.38, .26, .28, 1.3], [-.4, 1.2, -.32, .3, 1.1], [.55, 1.3, -.2, .22, 1], [-.55, 1.42, .12, .24, 1.2], [.15, 1.0, -.38, .2, 1.4]]) o.push([sph(r, sx, .8, .55, x, y + Y, z, 7, 5), p]);
    o.push([limb(.26, .2, .72, 1.2 + Y, 0, 1.02, 1.34 + Y, 0, 7), c], [sph(.2, 1.35, 1, .95, 1.2, 1.34 + Y, 0, 9, 7), brown ? c : p], [sph(.13, 1.2, .85, 1.1, 1.4, 1.26 + Y, 0, 8, 6), pink], [sph(.1, .6, 1.2, .6, 1.24, 1.46 + Y, 0, 6, 4), c]);
    for (const s of [-1, 1]) { o.push([sph(.028, 1, 1, 1, 1.28, 1.42 + Y, s * .16, 5, 4), '#0c0a08'], [sph(.02, 1, 1, 1, 1.5, 1.28 + Y, s * .05, 4, 3), h], [new THREE.SphereGeometry(.1, 6, 4).scale(.5, .4, 1.3).rotateX(s * -.25).translate(1.08, 1.44 + Y, s * .25), brown ? c : p], [limb(.03, .012, 1.12, 1.5 + Y, s * .12, 1.18, 1.62 + Y, s * .2, 4), '#e8e0cc']);
      if (lie) { o.push([limb(.08, .06, .5, .32, s * .3, .95, .1, s * .34), c], [limb(.09, .06, -.45, .3, s * .36, -.05, .1, s * .44), c]); } else { leg(o, .55, s * .22, .9, .48, .055, c, h, false); leg(o, -.55, s * .24, .92, .5, .058, c, h, true); } }
    if (!lie) o.push([sph(.16, 1.1, .8, 1, -.3, .72, 0, 7, 5), pink]); o.push([limb(.03, .018, -.78, 1.4 + Y, 0, -.9, .6 + Y * .6, 0, 4), c], [sph(.05, 1, 1.6, 1, -.9, .52 + Y * .6, 0, 5, 4), p]); return o; };
  /* a red fox, standing alert: russet coat, white bib and tail tip, black stockings and ear backs, a long brush of a tail */
  const fox = () => { const c = '#b85a24', c2 = '#9c4a1c', w = '#f2ece2', k = '#1c1614', o = [];
    o.push([sph(.16, 1.9, 1, .85, 0, .44, 0, 10, 7), c], [sph(.15, 1.05, 1.05, .9, .2, .46, 0), c], [sph(.15, 1.1, 1.05, .95, -.2, .45, 0), c2], [sph(.12, 1.6, .6, .7, .02, .36, 0), w], [sph(.1, .9, 1.1, .8, .3, .42, 0, 7, 5), w]);
    o.push([limb(.1, .07, .28, .5, 0, .42, .66, 0, 7), c], [sph(.095, 1.2, 1, 1.05, .47, .72, 0, 9, 7), c], [new THREE.ConeGeometry(.06, .2, 8).rotateZ(-P / 2).translate(.62, .69, 0), c], [new THREE.ConeGeometry(.045, .12, 7).rotateZ(-P / 2).scale(1, .8, 1.1).translate(.63, .665, 0), w], [sph(.02, 1, 1, 1, .72, .69, 0, 5, 4), k], [sph(.07, 1, .8, 1.5, .44, .67, 0, 7, 5), w]);
    for (const s of [-1, 1]) { o.push([sph(.016, 1, 1, 1, .53, .75, s * .06, 5, 4), '#2a1a0c'], [new THREE.ConeGeometry(.05, .14, 4).scale(.6, 1, 1).rotateX(s * .2).translate(.42, .86, s * .065), k], [new THREE.ConeGeometry(.035, .1, 4).scale(.5, 1, 1).rotateX(s * .2).translate(.435, .85, s * .065), '#e8c8b0']); leg(o, .2, s * .08, .4, .22, .03, k, k, false); leg(o, -.22, s * .085, .42, .23, .033, k, k, true); o.push([sph(.085, .9, 1.25, .7, -.2, .36, s * .085, 7, 5), c2], [sph(.07, .85, 1.2, .7, .2, .38, s * .08, 7, 5), c]); }
    const tail = (g, col) => { g.rotateZ(.5); g.translate(-.52, .36, 0); return [g, col]; }; o.push(tail(new THREE.SphereGeometry(.11, 9, 7).scale(2.4, 1, 1), c), tail(new THREE.SphereGeometry(.085, 7, 5).scale(1.2, 1, 1).translate(-.26, 0, 0), w)); return o; };
  /* a grey heron standing in the shallows: slate back, pale S-bent neck, a black eyebrow trailing into a plume, a long yellow dagger of a bill, thin legs */
  const heron = () => { const g = '#8a96a2', d = '#5a6672', w = '#e8ecee', k = '#16181c', y = '#d8a83a', lg = '#8a7a4a', o = [];
    o.push([sph(.15, 1.75, .95, .85, 0, .66, 0, 10, 7), g], [sph(.13, 1.5, .7, .5, -.04, .7, .1, 8, 5), d], [sph(.13, 1.5, .7, .5, -.04, .7, -.1, 8, 5), d], [sph(.07, 1.8, .5, .8, -.3, .62, 0, 6, 4), d], [sph(.1, 1.2, .8, .8, .12, .6, 0, 7, 5), w]);
    o.push([limb(.06, .04, .2, .7, 0, .3, .95, 0, 6), w], [limb(.04, .035, .3, .95, 0, .22, 1.12, 0, 6), w], [limb(.035, .033, .22, 1.12, 0, .31, 1.24, 0, 6), w], [sph(.05, 1.5, 1, .9, .36, 1.27, 0, 8, 6), w], [limb(.022, .004, .42, 1.265, 0, .68, 1.235, 0, 5), y], [sph(.03, 2.2, .5, 1.6, .33, 1.305, 0, 6, 4), k], [limb(.012, .004, .3, 1.3, 0, .1, 1.2, 0, 4), k]);
    for (const s of [-1, 1]) { o.push([sph(.011, 1, 1, 1, .4, 1.285, s * .04, 5, 4), '#e8c83a'], [limb(.016, .013, s * 0 - .02, .56, s * .05, .02, .28, s * .05, 5), lg], [limb(.013, .012, .02, .28, s * .05, -.01, 0, s * .05, 5), lg]); }
    return o; };
  /* a pond frog, sitting: a squat green body, pale throat, two bulging eyes, folded hind legs */
  const frog = () => { const g = '#5a9a3a', g2 = '#3f7a2a', p = '#d8e0a0', o = []; o.push([sph(.045, 1.3, .8, 1.05, 0, .035, 0, 8, 6), g], [sph(.035, 1.2, .8, 1, .045, .045, 0, 7, 5), g], [sph(.03, 1.2, .6, .9, .04, .025, 0, 6, 4), p]); for (const s of [-1, 1]) { o.push([sph(.014, 1, 1, 1, .06, .075, s * .022, 6, 5), g2], [sph(.007, 1, 1, 1, .068, .078, s * .026, 4, 3), '#0c0a08'], [sph(.028, 1.4, .6, .7, -.03, .02, s * .045, 6, 4), g2], [limb(.008, .006, .03, .03, s * .03, .06, .004, s * .045, 4), g2]); } return o; };
  return { deer, sheep, cow, fox, heron, frog };
}
