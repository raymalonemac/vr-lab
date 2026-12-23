/* ---------------------------------------------------------------------------
   DOWNTOWN — a city street at night, under a clear sky.

   Three blocks of an avenue running east–west, two cross streets with their
   lights, and the town going on beyond in every direction. Shop fronts line
   both sidewalks: a pub, a recording studio, an arcade, a dance school, a
   gym, a cinema, a school, and more doors kept for later or up for rent.
   Cars, cabs, trucks and bikes go by, people walk the sidewalks.

   Built to be cheap, and with nothing laid end to end: each building you can
   walk up to has a front painted for it alone, every other wall is put
   together window by window from one sheet (city-walls.js), and the ground
   takes its patches and stains from one long drawing of the avenue. Street
   furniture is four shapes drawn as instances; walls and shop fronts are
   painted, so only the road, the furniture, the cars and the people need real
   lighting, from one sky light and the sun or the moon.

   Names and signs are invented: no real brands.
   --------------------------------------------------------------------------- */
import { say } from './voix-lab.js';
import { winterSky, NIGHT, bows } from './winter-look.js';
import { block } from './soft.js';
import { unseen } from './unseen.js';
import { lineWorld } from './bubble.js';
import { letGo, PHONE, OLD, FLAT } from './lean.js';   /* phones: a painted picture is not held twice */
import { shopFronts } from './city-shops.js';
import { streetThings } from './city-props.js';
import { traffic } from './city-traffic.js';
import { people } from './city-people.js';
import { xmas } from './city-xmas.js';
import { citySeason } from './city-season.js';
import { snowy, festive, isDay as dayOf, keepDay, ruled } from './season.js';
import { cityNoise } from './city-sound.js';
import { cityWalls } from './city-walls.js';
import { cityDrone } from './city-drone.js';
import { cityPark } from './city-park.js';
import { softBox, soften } from './soft.js';
import { cityGarden } from './city-garden.js';
import { citySides, sideKind, sideFloors, sideWidth } from './city-sidestreets.js';
import { cityForest } from './city-forest.js';
import { cityStreet } from './city-street.js';
import { cityRink } from './city-rink.js';
import { cityFireworks } from './city-fireworks.js';
import { cityFireflies } from './fireflies.js';
import { cityHerd } from './city-herd.js';
import { cityFarm } from './city-farm.js';
import { citySky } from './city-sky.js';
import { cityScenery } from './city-scenery.js';
import { cityBase } from './city-base.js';
import { cityWorks } from './city-works.js';
import { truckStop } from './city-truckstop.js';
import { islands } from './city-islands.js';
import { restStop } from './city-reststop.js';
import { chapel } from './city-chapel.js';
import { fieldLife } from './city-fieldlife.js';
import { wayside } from './city-wayside.js';
import { wayside2 } from './city-wayside2.js';
import { wayside3 } from './city-wayside3.js';
import { cityRiders } from './city-riders.js';
import { cityCraft } from './city-craft.js';
import { cityHoops } from './city-hoops.js';
import { photo, stuff, envData, canvasData, envTexture, envSwap, sunShade, SHADE } from './photo.js';
import { cityMap } from './city-map.js';
import { cityManor } from './city-manor.js';
import { cityCavern } from './city-cavern.js';
import { cityCoaster } from './city-coaster.js';
import { cityMetro } from './city-metro.js';
import { cityPolice } from './city-police.js';
import { cityCar } from './city-car.js';
import { cityCoaster2 } from './city-coaster2.js';
import { cityDino } from './city-dino.js';
import { wetPlants } from './wet-plants.js';
import { cityBike } from './city-bike.js';
import { cityRadio } from './city-radio.js';

export const CITY = { RW: 6.4, HALF: 11, LEN: 217, FAR: 325, RY: -0.14, GF: 4.8, FL: 3.4, BAY: 2.6, CX: [-161, -96.5, -32, 32, 96.5, 161], CH: 5, DEPTH: 16 };
const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

/* the shops, west to east, on each side of each block: [id, width m, floors above the shop, wall tile] */
const BLOCKS = [-152.5, -88, -23.5, 40.5, 105, -193.5, 169.5];
const LOTS = {
  N: [[['aquarium', 14, 4, 0], ['pets', 10, 3, 0], ['fire', 12.5, 2, 0], ['planet', 11, 5, 0]],
      [['gym', 13, 5, 4], ['bakery', 10, 4, 0], ['laundry', 10.5, 6, 1], ['cinema', 14, 2, 5]],
      [['diner', 10, 3, 0], ['school', 16, 3, 0], ['arcade', 11, 5, 4], ['gallery', 10, 7, 1]],
      [['hotel', 13, 14, 2], ['rent2', 10, 5, 0], ['books', 11.5, 4, 1], ['bank', 13, 10, 2]],
      [['lutins', 11, 4, 0], ['choco', 10, 5, 0], ['serre', 13.5, 3, 0], ['luthier', 13, 4, 0]],
      [['rent1', 13, 4, 0], ['labo', 11, 5, 0], ['deux', 12, 4, 0], ['cinq', 12, 5, 0]],
      [['pharmacie', 12, 4, 0], ['tele', 12, 6, 0], ['premiere', 12, 3, 0], ['trois', 12, 4, 0]]],
  S: [[['pool', 10, 3, 0], ['detente', 8, 4, 0], ['climb', 15, 6, 0], ['bowling', 14.5, 4, 0]],
      [['dance', 13, 4, 5], ['pizza', 10, 6, 0], ['sucre', 11, 5, 1], ['barber', 13.5, 4, 0]],
      [['studio', 12, 6, 4], ['pub', 12, 4, 0], ['clothes', 11, 8, 2], ['coffee', 12, 5, 1]],
      [['records', 12, 4, 0], ['pharmacy', 12.5, 9, 3], ['magic', 8, 5, 1], ['alley', 4, 0, 0], ['flowers', 11, 6, 5]],   /* 'alley': a gap between two houses, and what hides at the end of it (city-drone.js) */
      [['puppets', 9.5, 3, 0], ['ludo', 9, 5, 0], ['trains', 10, 4, 0], ['atelier', 9, 4, 0], ['minigolf', 10, 3, 0]],
      [['trampo', 13, 3, 0], ['poste', 11, 3, 0]],
      [['horloger', 11, 4, 0], ['sushi', 12, 4, 0]]],
};
/* where you arrive: on the south sidewalk, straight across from the door of La Magie de Pluuume (the 'school' lot), a crosswalk between the two */
const HOME_X = (() => { for (let b = 0; b < BLOCKS.length; b++) { let x = BLOCKS[b]; for (const [id, w] of LOTS.N[b]) { if (id === 'school') return x + w / 2; x += w; } } return -5.5; })();

export function mount({ THREE, scene, camera, renderer, isMilane = () => false, low = false, click = () => {}, leave = () => {}, go = () => {}, can = () => false, locked = () => false, unlock = async () => false, askWord = null, mayDrive = () => true, talkTo = null, jailed = null, metro = null, heads = () => [], setYaw = null, sitAt = null, standUp = () => {}, act = null, isRay = () => false }) {
  const { RW, HALF, LEN, FAR, RY, GF, FL, BAY, CX, CH, DEPTH } = CITY;
  const group = new THREE.Group(); group.visible = false; scene.add(group); const born = performance.now(), steps = {}; let stepAt = born; const step = n => { const t = performance.now(); steps[n] = Math.round(t - stepAt); stepAt = t; };   /* how long each stretch of the building took (K.took), for whoever tunes the arrival */
  const keys = [], ticks = [];
  const dayRing = { value: 0 };
  /* how far you see, which the parts may widen before the first frame (the country round the town needs a long view): [near, far] of the fog by day and by night */
  const view = { far: 1300, near: .16, fogDay: [160, 1100], fogNight: [90, 620] }, floorAlso = [];
  const dayBits = { night: [], tint: [] };   /* what only shows at night, and what is painted dark and must be brightened by day: [material, how much] */
  const rnd = (() => { let s = 20261217; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const pick = a => a[Math.floor(rnd() * a.length)];
  const aniso = Math.min(low ? 2 : 8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
  const tex = (w, h, draw, rx = 0, ry = 0) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); }
    return letGo(t, cv, renderer);
  };
  const held = t => { t.userData.keep = true; return t; };   /* laid down several times over, each with its own repeat: its canvas stays */
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); group.add(m); return m; };

  let moonDiscG = null; const moonEye = new THREE.Vector3(); ticks.push(() => { if (!moonDiscG || !moonDiscG.visible) return; camera.getWorldPosition(moonEye); for (const m of moonDiscG.children) m.lookAt(moonEye); });   /* always square to your eye: a perfect circle, never an oval */
  /* ---------------- the sky: clear, deep, full of stars, a moon over the cinema ---------------- */
  {
    const W = low ? 1024 : 2048, H = W / 2;
    const skyT = tex(W, H, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h / 2);
      const N_ = snowy() ? NIGHT : ['#02040b', '#070d1f', '#131c38', '#2a2a48', '#4a3644']; [0, .5, .82, .94, 1].forEach((k, i) => gr.addColorStop(k, N_[i]));
      g.fillStyle = gr; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#0a0b12'; g.fillRect(0, h / 2, w, h / 2);
      /* a faint band of the Milky Way */
      /* it waves once round the sky and meets itself: laid slanting across the sheet, it left a straight edge where the sheet closes */
      for (let x = 0; x < w; x += 2) { const u = x / w * Math.PI * 2, y = h * (.2 + .075 * Math.sin(u + .6)), r = h * (.085 + .02 * Math.sin(u * 2 + 1)), a = .06 + .02 * Math.sin(u * 3), q = g.createLinearGradient(0, y - r, 0, y + r); q.addColorStop(0, 'rgba(120,140,200,0)'); q.addColorStop(.5, `rgba(120,140,200,${a})`); q.addColorStop(1, 'rgba(120,140,200,0)'); g.fillStyle = q; g.fillRect(x, y - r, 2, r * 2); }
      g.globalAlpha = 1;
      /* the moon, a little north-east, high enough to clear the roofs */
      const el = 44 * Math.PI / 180, mx = w * .685, my = h / 2 * (1 - el / (Math.PI / 2)), r = 13 * w / 2048, st = 1 / Math.cos(el);
      const halo = g.createRadialGradient(mx, my, 0, mx, my, r * 9); halo.addColorStop(0, 'rgba(190,205,255,.42)'); halo.addColorStop(.25, 'rgba(150,170,240,.14)'); halo.addColorStop(1, 'rgba(120,140,220,0)');
      g.fillStyle = halo; g.fillRect(mx - r * 12, my - r * 9, r * 24, r * 18);
      /* the moon itself is no longer painted here: a real one hangs in front of the sky (below) */
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false }));
    /* Dec 2026: the moon, from photographs of it, sharp and shining: a disc of its near side where the painted one was, a soft glow round it */
    { const el = 44 * Math.PI / 180, phi = .685 * Math.PI * 2, th = Math.PI / 2 - el, D = 760, dir = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)), R = D * Math.tan(.034);
      const mt = new THREE.TextureLoader().load(new URL('./land/moon.webp', import.meta.url).href); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 8;
      const disc = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), new THREE.MeshBasicMaterial({ map: mt, transparent: true, fog: false, depthWrite: false, toneMapped: false, color: new THREE.Color(1.18, 1.18, 1.22) }));
      const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const q = gc.getContext('2d'), rg = q.createRadialGradient(128, 128, 20, 128, 128, 128); rg.addColorStop(0, 'rgba(210,222,255,.55)'); rg.addColorStop(.3, 'rgba(170,190,255,.16)'); rg.addColorStop(1, 'rgba(120,140,220,0)'); q.fillStyle = rg; q.fillRect(0, 0, 256, 256); } const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(R * 7, R * 7), new THREE.MeshBasicMaterial({ map: gt, transparent: true, fog: false, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      for (const [m, k] of [[glow, 1.004], [disc, 1]]) { m.position.copy(dir).multiplyScalar(D * k); m.lookAt(0, 0, 0); m.renderOrder = -1; m.raycast = () => {}; }
      const moonDisc = new THREE.Group(); moonDisc.add(glow, disc); moonDisc.name = 'moon'; sky.add(moonDisc); moonDiscG = moonDisc; }
    sky.renderOrder = -10; sky.frustumCulled = false; group.add(sky); dayBits.sky = sky; dayBits.skyT = skyT;
    /* the stars are points of light, sharp at any distance: many faint, a few bright */
    const dot = tex(32, 32, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, '#fff'); q.addColorStop(.35, 'rgba(255,255,255,.9)'); q.addColorStop(.7, 'rgba(255,255,255,.25)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });   /* round, not square */
    for (const [n, size] of [[low ? 1300 : 2400, 1.5], [170, 2.7]]) { const p = [], c = [];
      for (let i = 0; i < n; i++) { const el = Math.asin(.05 + rnd() * .95), az = rnd() * Math.PI * 2, b = (size > 2 ? .7 + rnd() * .3 : .2 + Math.pow(rnd(), 2) * .7) * Math.min(1, el / .3), k = rnd(); if (i % 2) continue;   /* every second one: a calmer sky, and nothing else in town moves */
        p.push(Math.cos(el) * Math.cos(az) * 780, Math.sin(el) * 780, Math.cos(el) * Math.sin(az) * 780); c.push(b * (k < .15 ? 1 : k < .3 ? .75 : .95), b * (k < .15 ? .85 : .9), b * (k < .15 ? .68 : 1)); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const st = new THREE.Points(geo, new THREE.PointsMaterial({ size: size * 1.5, map: dot, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, transparent: true, toneMapped: false })); st.renderOrder = -9.5; st.frustumCulled = false; group.add(st); dayBits.night.push(st); (dayBits.stars ??= []).push(st); }
    /* the rest of the town, far off: towers against the sky, their windows lit */
    const lineT = tex(low ? 2048 : 4096, 512, (g, w, h) => {   /* once round the horizon, no tower drawn twice */
      g.clearRect(0, 0, w, h); const kx = w / 6144;
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 132; i++) {
        const bw = (22 + rnd() * 60) * kx, bh = (pass ? 60 + rnd() * 210 : 120 + rnd() * 330) * (rnd() < .12 ? 1.25 : 1), x = rnd() * w, top = h - bh;
        const sh = pass ? 16 + rnd() * 10 : 9 + rnd() * 8; g.fillStyle = `rgb(${sh},${sh + 3},${sh + 12})`; g.fillRect(x, top, bw, bh); if (x + bw > w) g.fillRect(x - w, top, bw, bh);
        if (rnd() < .3) { g.fillRect(x + bw * .3, top - 14, bw * .4, 14); if (rnd() < .5) { g.fillRect(x + bw / 2 - 1, top - 44, 2, 30); g.fillStyle = '#ff3528'; g.fillRect(x + bw / 2 - 2, top - 47, 4, 4); } }
        const lit = .12 + rnd() * .3, warm = rnd() < .5;
        for (let yy = top + 5; yy < h - 4; yy += 7) for (let xx = x + 2; xx < x + bw - 2; xx += Math.max(2, 5 * kx)) if (rnd() < lit) {
          g.fillStyle = warm ? `rgba(255,${200 + rnd() * 40},${130 + rnd() * 60},${.5 + rnd() * .5})` : `rgba(${190 + rnd() * 40},${220 + rnd() * 30},255,${.5 + rnd() * .5})`; g.fillRect(xx % w, yy, Math.max(1, 3 * kx), 4); }
      }
      const hz = g.createLinearGradient(0, h * .55, 0, h); hz.addColorStop(0, 'rgba(70,50,70,0)'); hz.addColorStop(1, 'rgba(90,62,70,.55)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(0, 0, w, h);
    });
    lineT.wrapS = THREE.RepeatWrapping;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(520, 520, 190, 64, 1, true), new THREE.MeshBasicMaterial({ map: lineT, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
    ring.position.y = 80; ring.renderOrder = -9; ring.frustumCulled = false; group.add(ring); dayBits.ring = ring;
    /* by day the far town is pale shapes in the haze, not dark towers with their lamps on */
    ring.material.onBeforeCompile = sh => { sh.uniforms.uDayLift = dayRing; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDayLift;').replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.60, 0.69, 0.80 ) + diffuseColor.rgb * 0.22, uDayLift );'); };
  }

  step('sky');
  /* ---------------- light: the sky's own glow and the moon; the lamps are painted pools ---------------- */
  const SUN = [85, 95, -30];   /* the day's sun: along the avenue, so that it reaches the street */
  const hemi = new THREE.HemisphereLight(0x9fb2e6, 0x6a4f38, low ? 1.25 : 1.1); group.add(hemi);
  const moon = new THREE.DirectionalLight(0xb9cdff, .55); moon.position.set(40, 90, -70); group.add(moon);   /* the moon by night, the sun by day */

  /* ---------------- four shapes, drawn as instances ---------------- */
  let ENV_N = null; const ENV = (() => { const t = tex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060a18'); gr.addColorStop(.48, '#1a2038'); gr.addColorStop(.52, '#3a2c30'); gr.addColorStop(1, '#0c0c10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = h * (.42 + rnd() * .2), r = 3 + rnd() * 9, c = pick(['255,190,110', '255,236,200', '120,200,255', '255,90,120', '255,150,60']);
      const rg = g.createRadialGradient(x, y, 0, x, y, r * 2); rg.addColorStop(0, `rgba(${c},1)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
  }); t.userData.keep = true; ENV_N = canvasData(THREE, t.image, 1.6); t.dispose(); return envTexture(THREE, ENV_N); })(), ENV_D = envData(THREE, 'day') || ENV_N;
  const MATS = {
    plain: new THREE.MeshStandardMaterial({ roughness: .82, envMap: ENV, envMapIntensity: .55 }),
    metal: new THREE.MeshStandardMaterial({ roughness: .34, metalness: .85, envMap: ENV, envMapIntensity: 1.2 }),
    glass: new THREE.MeshStandardMaterial({ roughness: .06, metalness: .3, transparent: true, opacity: .45, envMap: ENV, envMapIntensity: 1.6 }),
    snow: new THREE.MeshStandardMaterial({ roughness: .93, envMap: ENV, envMapIntensity: .8, normalMap: snowy() ? photo(THREE, 'snow-n', { srgb: false, aniso }) : null }),
    glow: new THREE.MeshBasicMaterial({ toneMapped: false }),
    paint: new THREE.MeshStandardMaterial({ roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),   /* lines on the road: always drawn over the asphalt, never flickering into it */
  };
  soften([MATS.plain, MATS.metal, MATS.glass, MATS.glow]);
  const GEOS = {
    box: softBox(THREE), pill: softBox(THREE, { pill: low || PHONE ? 1 : 2 }), flat: new THREE.BoxGeometry(1, 1, 1),   /* soft.js: nothing blocky */
    cyl: new THREE.CylinderGeometry(.5, .5, 1, low ? 18 : PHONE ? 22 : 28),
    cone: new THREE.CylinderGeometry(.2, .5, 1, low ? 18 : PHONE ? 22 : 28),
    sph: new THREE.SphereGeometry(.5, low ? 12 : PHONE ? 16 : 22, low ? 8 : PHONE ? 11 : 15),
    bank: (() => { const g = new THREE.SphereGeometry(.5, PHONE || low ? 14 : 26, PHONE || low ? 8 : 15), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .09 * Math.sin(x * 9 + 1) * Math.cos(z * 8) + .06 * Math.sin(z * 13 + y * 7); p.setXYZ(i, x * k, y * (y > 0 ? k : 1), z * k); } g.computeVertexNormals(); return g; })(),   /* a heap of snow, soft all over */
    lump: new THREE.SphereGeometry(.5, low ? 10 : 16, low ? 7 : 11),   /* a ball with few faces: snow, bulbs, anything there is a lot of */
  };
  const lists = {};
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  let frame = new THREE.Matrix4();
  let nth = 0; const hair = v => nth * Math.min(.0008, Math.abs(v) * .002);   /* no two pieces the same size: faces laid flush never flicker (see room-kit.js) */
  const put = (shape, mat, sx, sy, sz, x, y, z, color = '#ffffff', rx = 0, ry = 0, rz = 0) => {
    if (shape === 'box' && Math.min(sx, sy, sz) < (PHONE || low ? .075 : .03)) shape = 'flat';   /* too thin for a rounded edge to show */
    nth = (nth + 1) % 29; sx += hair(sx); sy += hair(sy); sz += hair(sz);
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(frame);
    (lists[mat + '|' + shape] ??= []).push({ m: _m.clone(), c: new THREE.Color(color) });
  };
  /* at(x, z, ry, fn): build a thing in its own frame; local -z looks the way ry turns it */
  const at = (x, z, ry, fn, y = 0) => { const keep = frame; frame = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)).premultiply(keep); fn(); frame = keep; };
  const world = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(frame);

  /* light on the ground (pools) and round the lamps (halos): painted, no real lights */
  const pools = [], halos = { s: [], m: [], l: [] };
  const pool = (x, z, sx, sz, color, k = 1, y = .012) => pools.push([x, y, z, sx, sz, new THREE.Color(color).multiplyScalar(k)]);
  const halo = (x, y, z, color, size = 'm', k = 1) => halos[size].push([x, y, z, new THREE.Color(color).multiplyScalar(k)]);

  /* quads cut from sheets that other files bring (posters, street names, the Christmas neon): one mesh per sheet */
  const batches = {}, batchTex = {};
  const quad = (key, a, b, c, d, u0, v0, u1, v1) => { const B = batches[key] ??= { p: [], u: [] };
    B.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); B.u.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); };
  /* the walls themselves, and what makes the ground different everywhere: city-walls.js */
  const W = cityWalls({ THREE, group, renderer, low, aniso, C: CITY, sun: SUN });
  const G = W.ground({ snow: snowy(), RW, HALF, CX, CH, crossX: HOME_X });
  const wall = () => {};   /* (nothing asks for the old tiled walls any more) */
  const TS = low || PHONE ? 512 : 1024;
  /* painted fronts are brightened by day without burning out what is already bright */
  const dayU = { value: 0 };
  const dayLift = m => { m.onBeforeCompile = sh => { sh.uniforms.uDayLift = dayU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDayLift;').replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, pow( max( diffuseColor.rgb, vec3( 0.0 ) ), vec3( 0.62 ) ) * 1.03, uDayLift );'); }; return m; };

  step('shapes');
  /* ---------------- the ground ---------------- */
  const shade = { uShade: { value: null }, uShadeAt: { value: new THREE.Vector4(0, 0, 0, 0) }, uShadeOn: { value: 0 } };   /* filled in once every house stands */
  const pics = {}, flat = (name, x0, x1, z0, z1, y, per, rough, tone = 1) => { const p = pics[name] ??= stuff(THREE, name, { aniso });
    const m = G(new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, normalScale: new THREE.Vector2(.9, .9), color: new THREE.Color(tone, tone, tone), roughness: rough, metalness: 0, envMap: ENV, envMapIntensity: .6 }), per, name === 'slabs' ? 'laySlabs( T, UV, 4. )' : undefined); m.customProgramCacheKey = () => 'ground' + name; inShade(m, 1); return plane(x1 - x0, z1 - z0, m, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, -Math.PI / 2); };
  /* a lit material that knows the town's shadows: the sun's part goes, the sky's part stays */
  const inShade = (m, gw) => { m.userData.plainShape = true;   /* (bubble.js) its corners stay where they are: it can be drawn as distance alone */ const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.onBeforeCompile = (sh, r) => { if (was) was(sh, r); Object.assign(sh.uniforms, shade); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vShP;').replace('#include <project_vertex>', '#include <project_vertex>\n\tvec4 shW = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n\tshW = instanceMatrix * shW;\n#endif\n\tvShP = ( modelMatrix * shW ).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vShP;\n' + SHADE).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n\tfloat shS = sunAt( vShP );\n\treflectedLight.directDiffuse *= shS;\n\treflectedLight.directSpecular *= shS;'); }; m.customProgramCacheKey = () => key + 'shade'; return m; };
  const ZFAR = 96;
  /* the town's own ground: tarmac under everything built. Beyond this rectangle is the country (city-park.js) */
  const cityRect = { x0: -FAR - 25, x1: FAR + 25, z0: -135, z1: 135 };
  /* Dec 2026: the town is no longer a rectangle: its edge wanders like a real town's. townIn(x, z): inside the town's own shape; the streets and the first rows along them always are */
  const XR = FAR + 12, ZR = 130, blobR = a => 1 + .13 * Math.sin(3 * a + .7) + .08 * Math.sin(5 * a + 2.1) + .05 * Math.sin(8 * a + .3);
  const townBlob = (x, z) => { const u = x / XR, v = z / ZR, a = Math.atan2(v, u), r = blobR(a); return u * u + v * v < r * r; };
  const townNeed = (x, z) => (Math.abs(z) < HALF + DEPTH * 2 + 4 && Math.abs(x) < FAR + 6) || CX.some(cx => Math.abs(x - cx) < CH + 3.5 + DEPTH + 3 && Math.abs(z) < ZFAR + DEPTH + 14);
  const townIn = (x, z) => townNeed(x, z) || townBlob(x, z);
  { const plate = flat('asphalt', cityRect.x0, cityRect.x1, cityRect.z0, cityRect.z1, RY, 3.2, .86, .62), sh = new THREE.Shape(), N = 360;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); let r = 0; for (let q = 0; q < 420; q += 1.5) if (townIn(c * q, sn * q)) r = q; r += 5; const x = c * r, z = sn * r; if (i) sh.lineTo(x, -z); else sh.moveTo(x, -z); }
    plate.geometry.dispose(); plate.geometry = new THREE.ShapeGeometry(sh, 1); plate.position.set(0, RY, 0); }
  const EDG = [-FAR, ...CX, FAR], SLABS = EDG.slice(1).map((e, i) => [i ? EDG[i] + CH : -FAR, i < CX.length ? e - CH : FAR]);
  for (const [x0, x1] of SLABS) for (const sd of [-1, 1]) {
    flat('slabs', x0 + (Math.abs(x0) < FAR ? .2 : 0), x1 - (Math.abs(x1) < FAR ? .2 : 0), sd < 0 ? -ZFAR : RW + .2, sd < 0 ? -RW - .2 : ZFAR, 0, 6, .92, .95);   /* up to the curb stone, not under it */
    put('box', 'plain', x1 - x0, .15, .2, (x0 + x1) / 2, -.074, sd * (RW + .1), '#8b8a85');                                                   /* the curb along the avenue */
    for (const xe of [x0, x1]) if (Math.abs(xe) < FAR) put('box', 'plain', .2, .15, ZFAR - RW, xe + (xe === x0 ? .1 : -.1), -.074, sd * (RW + ZFAR) / 2, '#8b8a85');   /* and round the corner */
  }
  /* paint on the road */
  const paint = (x0, x1, z0, z1, c = '#c9c7bd') => put('box', 'paint', x1 - x0, .006, z1 - z0, (x0 + x1) / 2, RY + .005, (z0 + z1) / 2, c);
  const RUNS = EDG.slice(1).flatMap((e, i) => { const a = i ? EDG[i] + CH + 4.4 : -FAR, b = i < CX.length ? e - CH - 4.4 : FAR; return HOME_X > a && HOME_X < b ? [[a, HOME_X - 2.7], [HOME_X + 2.7, b]] : [[a, b]]; });
  for (const [x0, x1] of RUNS) {
    paint(x0, x1, -.16, -.06, '#c9a227'); paint(x0, x1, .06, .16, '#c9a227');                 /* double yellow */
    for (const sd of [-1, 1]) { paint(x0, x1, sd * 3.3 - .05, sd * 3.3 + .05); paint(x0, x1, sd * 4.4 - .05, sd * 4.4 + .05);   /* the bike lane */
      for (let x = x0 + 3; x < x1 - 3; x += 6) if (Math.abs(x) < LEN + 30) paint(x - .05, x + .05, sd > 0 ? 4.4 : -6.3, sd > 0 ? 6.3 : -4.4); }   /* parking bays */
  }
  /* the walking-person sign: one printed plate on each side of its post, so the post never crosses the picture */
  const signT = tex(256, 384, (g, w) => { const P2 = Math.PI * 2; g.translate(w / 2, 128); g.save(); g.rotate(Math.PI / 4); g.fillStyle = '#ffd11a'; g.beginPath(); g.roundRect(-86, -86, 172, 172, 16); g.fill(); g.lineWidth = 6; g.strokeStyle = '#17140c'; g.beginPath(); g.roundRect(-77, -77, 154, 154, 10); g.stroke(); g.restore();
    g.fillStyle = g.strokeStyle = '#17140c'; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(6, -62, 13, 0, P2); g.fill(); const L = (w2, ...p) => { g.lineWidth = w2; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); };
    L(25, [2, -32], [-2, 6]); L(13, [-2, 10], [16, 34], [18, 66]); L(13, [-3, 10], [-12, 38], [-32, 62]); L(9, [6, -36], [25, -14], [42, -8]); L(9, [-4, -36], [-22, -16], [-26, 6]);
    g.translate(0, 190); g.fillStyle = '#ffd11a'; g.beginPath(); g.roundRect(-92, -36, 184, 72, 10); g.fill(); g.lineWidth = 5; g.beginPath(); g.roundRect(-85, -29, 170, 58, 6); g.stroke(); L(12, [46, 0], [-40, 0]); L(12, [-18, -20], [-42, 0], [-18, 20]); });
  const signM = new THREE.MeshStandardMaterial({ map: signT, alphaTest: .5, roughness: .45 }), signG = new THREE.PlaneGeometry(.8, 1.2);
  const walkSign = (x, z) => { for (const e of [-1, 1]) { const m = new THREE.Mesh(signG, signM); m.position.set(x + e * .055, 2.42, z); m.rotation.y = e * Math.PI / 2; group.add(m); } };
  /* the crosswalk from where you land to Pluuume's door: stripes, a stop line each way, and lights set in the road along its edges */
  for (let z = -RW + .5; z < RW - .2; z += 1.1) paint(HOME_X - 1.6, HOME_X + 1.6, z, z + .55, '#e4e2d8');
  paint(HOME_X - 2.5, HOME_X - 2.1, .2, RW - .2, '#d8d6cc'); paint(HOME_X + 2.1, HOME_X + 2.5, -RW + .2, -.2, '#d8d6cc');
  for (const sx of [-1, 1]) { for (let z = -RW + .7; z < RW; z += 1.4) { put('cyl', 'glow', .13, .02, .13, HOME_X + sx * 1.85, RY + .012, z, '#ffd23a'); halo(HOME_X + sx * 1.85, RY + .06, z, '#ffc21f', 's', .9); }
    if (!FLAT) for (const sd of [-1, 1]) at(HOME_X + sx * 2.5, sd * (RW + .5), Math.PI / 2, () => {   /* a walking-person sign on a post at each corner, facing the traffic, two amber lamps over it */
      put('cyl', 'metal', .07, 3.1, .07, 0, 1.55, 0, '#8d9399'); walkSign(HOME_X + sx * 2.5, sd * (RW + .5));
      for (const dx of [-.2, .2]) { put('sph', 'glow', .13, .13, .13, dx, 3.16, 0, '#ffb21f'); const w = world(dx, 3.16, 0); halo(w.x, w.y, w.z, '#ffa81f', 's', .22); } put('cyl', 'metal', .035, .4, .035, 0, 3.12, 0, '#8d9399', 0, 0, Math.PI / 2); }); }
  for (const cx of CX) {
    for (const s of [-1, 1]) { const xa = cx + s * (CH + .9), xb = cx + s * (CH + 3.9);                   /* zebra across the avenue, and the stop line before it */
      for (let z = -RW + .5; z < RW - .2; z += 1.1) paint(Math.min(xa, xb), Math.max(xa, xb), z, z + .55, '#d8d6cc');
      paint(cx + s * (CH + 4.3) - .2, cx + s * (CH + 4.3) + .2, s < 0 ? .2 : -RW + .2, s < 0 ? RW - .2 : -.2, '#d8d6cc'); }
    for (const sd of [-1, 1]) { for (let x = cx - CH + .4; x < cx + CH - .3; x += 1.1) paint(x, x + .55, sd > 0 ? RW + .9 : -RW - 3.9, sd > 0 ? RW + 3.9 : -RW - .9, '#d8d6cc');   /* zebra across the side street */
      paint(cx - .16, cx - .06, sd > 0 ? RW + 5 : -ZFAR, sd > 0 ? ZFAR : -RW - 5, '#c9a227'); paint(cx + .06, cx + .16, sd > 0 ? RW + 5 : -ZFAR, sd > 0 ? ZFAR : -RW - 5, '#c9a227');
      paint(sd > 0 ? cx + .2 : cx - CH + .2, sd > 0 ? cx + CH - .2 : cx - .2, sd * (RW + 4.3) - .2, sd * (RW + 4.3) + .2, '#d8d6cc'); }
  }

  step('ground');
  /* ---------------- buildings ---------------- */
  /* a building is its front and a wall down each side: nothing solid behind the front for it to flicker against */
  const roofBits = (x0, x1, zf, side, h) => {   /* what stands on a roof: a parapet, a water tank, vents, an aerial */
    const xc = (x0 + x1) / 2, w = x1 - x0, zc = zf + side * DEPTH / 2;
    put('box', 'plain', w, .5, .3, xc, h + .25, zf + side * .15, '#2a2522');
    const r = rnd();
    if (r < .4 && h < 40) at(xc + (rnd() - .5) * w * .4, zc - side * 3, 0, () => {   /* a wooden water tank on legs */
      for (const [dx, dz] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) put('box', 'metal', .1, 2.4, .1, dx, h + 1.2, dz, '#3a3d42');
      put('cyl', 'plain', 2.6, 2.8, 2.6, 0, h + 3.8, 0, '#4a3828'); put('cone', 'plain', 2.9, .9, 2.9, 0, h + 5.65, 0, '#2c241e'); for (const y of [2.9, 3.8, 4.7]) put('cyl', 'metal', 2.66, .06, 2.66, 0, h + y, 0, '#2b2d30'); });
    else if (r < .75) for (let i = 0; i < 3; i++) put('box', 'metal', 1.2 + rnd() * 1.6, .9 + rnd() * .8, 1.2 + rnd(), xc + (rnd() - .5) * w * .6, h + .6, zc + (rnd() - .5) * 6, '#4b4f55');
    if (h > 30) { put('cyl', 'metal', .12, 9, .12, xc, h + 4.5, zc, '#4a4d52'); halo(xc, h + 9.1, zc, '#ff2a1c', 'm', 1); put('sph', 'glow', .3, .3, .3, xc, h + 9.1, zc, '#ff3a2a'); }
  };
  /* every house has a roof (seen from the air) and is something a flying thing can bump into: [x0, x1, z0, z1, top] */
  const solids = [], ROOF = ['#2b2c30', '#3a3a3e', '#4a4640', '#34363a', '#56544e', '#3f4a44', '#6a6c70', '#44403c'];
  const allRoofs = [];
  const roof = (xa, xb, za, zb, h, n = 0) => { const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), z0 = Math.min(za, zb), z1 = Math.max(za, zb); put('box', 'plain', x1 - x0 - .1, .24, z1 - z0 - .1, (x0 + x1) / 2, h - .13, (z0 + z1) / 2, ROOF[n % ROOF.length]); allRoofs.push([x0, x1, z0, z1, h]); if (x1 > -240 && x0 < 240 && z1 > -90 && z0 < 90) solids.push([x0, x1, z0, z1, h]); };
  let alley = null;
  /* a named lot on the walkable blocks: a front painted for it alone, plain party walls, and on the block's two ends a wall of windows over small shops */
  const reliefs = [], sideLots = [], CORNER = ['shops', 'deco', 'loft', 'shops', 'deco'];   /* houses built one by one, with real relief (city-sidestreets.js) */
  const shops = []; let bn = 0;   /* bn: every house its own number, for a look of its own */
  for (const side of [-1, 1]) LOTS[side < 0 ? 'N' : 'S'].forEach((row, bi) => { let x = BLOCKS[bi];
    for (const [id, w, floors] of row) { const zf = side * HALF, h = GF + floors * FL, x0 = x, x1 = x + w; x = x1; if (id === 'alley') { alley = { x0, x1, side, zf, deep: 13, back: GF + 2 * FL }; continue; } const sp = W.SPEC[id] || W.SPEC.later, L = W.lookOf(id), zb = zf + side * DEPTH;
      if (side < 0) W.face(x1, zb, x0, zb, 0, h, L, { blank: 1 }); else W.face(x0, zb, x1, zb, 0, h, L, { blank: 1 }); roof(x0, x1, zf, zb, h, ++bn);
      const lot0 = { id, x0, x1, w, side, zf, h, floors }; W.front(lot0); if (lot0.rel) reliefs.push(lot0);
      if (bi === 5 || x0 > BLOCKS[bi] + .01) W.face(x0 + .06, zf + side * DEPTH * (side < 0 ? 1 : 0), x0 + .06, zf + side * DEPTH * (side < 0 ? 0 : 1), 0, h, L, { blank: 1 }); if (bi === 6 || id !== row[row.length - 1][0]) W.face(x1 - .06, zf + side * DEPTH * (side < 0 ? 0 : 1), x1 - .06, zf + side * DEPTH * (side < 0 ? 1 : 0), 0, h, L, { blank: 1 });
      put('box', 'plain', w + .1, .34, .5, (x0 + x1) / 2, h - .2, zf - side * .2, sp.corniceCol || sp.trim || '#3b342e'); put('box', 'plain', w, .22, .3, (x0 + x1) / 2, GF + .1, zf - side * .12, '#2e2925');   /* cornice, and the band over the shop */
      roofBits(x0, x1, zf, side, h);
      shops.push({ id, x0, x1, w, side, zf, h, floors });
    }
    /* the block's two ends look onto the side streets */
    const first = BLOCKS[bi], last = x, hA = GF + row[0][2] * FL, hB = GF + row[row.length - 1][2] * FL, za = Math.min(side * HALF, side * (HALF + DEPTH)), zb = Math.max(side * HALF, side * (HALF + DEPTH));
    const corner = (xf, sx, h, fl, n) => sideLots.push({ cx: xf, sx, xf, z0: za, z1: zb, h, fl, n, kind: CORNER[n % CORNER.length], id: 'c' });
    if (bi !== 5) corner(first - .03, 1, hA, row[0][2], 900 + bi * 4 + side);
    if (bi !== 6) corner(last + .03, -1, hB, row[row.length - 1][2], 950 + bi * 4 + side);
  });
  /* the alley: the two houses' own side walls already come down to the ground (a second wall drawn over them is what used to flicker), and a low back wall closes it */
  if (alley) { const a = alley, zf = a.zf, zb = zf + a.side * a.deep, L = W.look(4242), za = Math.min(zf, zb), zc = Math.max(zf, zb);
    if (a.side > 0) W.face(a.x1, zb, a.x0, zb, 0, a.back, L, { blank: 1 }); else W.face(a.x0, zb, a.x1, zb, 0, a.back, L, { blank: 1 });
    roof(a.x0, a.x1, zb, zf + a.side * DEPTH, a.back, 3); }
  /* the avenue going on, either way, as far as you can see: no two houses alike, no two windows in a row the same */
  for (const side of [-1, 1]) for (const dir of [-1, 1]) { let x = dir < 0 || side < 0 ? 193.5 : 192.5;   /* from the street after the last of the named shops */
    while (x < FAR) { const w = 10 + rnd() * 10, fl = 3 + Math.floor(rnd() * (x > 230 ? 22 : 11)), h = GF + fl * FL, zf = side * HALF, xa = dir * x, xb = dir * (x + w), x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), L = W.look(++bn, fl > 12), far = x > (low ? 110 : PHONE ? 175 : 235), o = { coarse: far };
      W.face(x0 + .06, zf + side * DEPTH * (side < 0 ? 1 : 0), x0 + .06, zf + side * DEPTH * (side < 0 ? 0 : 1), 0, h, L, { blank: 1, coarse: far }); W.face(x1 - .06, zf + side * DEPTH * (side < 0 ? 0 : 1), x1 - .06, zf + side * DEPTH * (side < 0 ? 1 : 0), 0, h, L, { blank: 1, coarse: far });
      if (x < 262 && !low) sideLots.push({ av: side, x0, x1, zf, z0: zf, z1: zf, cx: dir * 1000, sx: side, xf: (x0 + x1) / 2, h, fl, n: bn, kind: fl > 7 ? (bn % 2 ? 'deco' : 'modern') : ['loft', 'shops', 'deco'][bn % 3] }); else if (side < 0) { W.shopRow(x0, zf, x1, zf, bn); W.face(x0, zf, x1, zf, GF, h, L, o); } else { W.shopRow(x1, zf, x0, zf, bn); W.face(x1, zf, x0, zf, GF, h, L, o); }
      { const zb = zf + side * DEPTH; if (side < 0) W.face(x1, zb, x0, zb, 0, h, L, { blank: 1, coarse: far }); else W.face(x0, zb, x1, zb, 0, h, L, { blank: 1, coarse: far }); roof(x0, x1, zf, zb, h, bn); }
      if (x < 240) roofBits(x0, x1, zf, side, h); x += w; } }
  /* the side streets, lined both sides */
  for (const cx of CX) for (const sx of [-1, 1]) for (const sd of [-1, 1]) { let z = HALF + DEPTH; const xf = cx + sx * (CH + 3.5);
    while (z < ZFAR + 30) { if (z > 60 && !townBlob(xf, sd * (z + 10))) break;   /* the town's edge */ const near = z < ZFAR - 2, sk = sideKind(cx), d = near ? sideWidth(sk, rnd) : 11 + rnd() * 10, fl = near ? sideFloors(sk, rnd) : 4 + Math.floor(rnd() * 12), h = GF + fl * FL, za = sd * z, zb = sd * (z + d), z0 = Math.min(za, zb), z1 = Math.max(za, zb), L = W.look(++bn, fl > 12), far = z > (low ? 45 : 70), o = { coarse: far };
      W.face(xf + sx * DEPTH * (sx > 0 ? 1 : 0), z0 + .06, xf + sx * DEPTH * (sx > 0 ? 0 : 1), z0 + .06, 0, h, L, { blank: 1, coarse: far }); W.face(xf + sx * DEPTH * (sx > 0 ? 0 : 1), z1 - .06, xf + sx * DEPTH * (sx > 0 ? 1 : 0), z1 - .06, 0, h, L, { blank: 1, coarse: far });
      if (near) sideLots.push({ cx, sx, xf, z0, z1, h, fl, n: bn, kind: sk }); else if (sx > 0) { W.shopRow(xf, z0, xf, z1, bn); W.face(xf, z0, xf, z1, GF, h, L, o); } else { W.shopRow(xf, z1, xf, z0, bn); W.face(xf, z1, xf, z0, GF, h, L, o); }
      { const xb = xf + sx * DEPTH; if (sx > 0) W.face(xb, z1, xb, z0, 0, h, L, { blank: 1, coarse: far }); else W.face(xb, z0, xb, z1, 0, h, L, { blank: 1, coarse: far }); }   /* and its back: every house has four walls, whichever way a drone comes at it */
      roof(xf, xf + sx * DEPTH, z0, z1, h, bn); z += d; } }
  /* behind the first row, more town, row on row: from above there is no bare ground between the streets */
  { const gaps = EDG.slice(1).map((e, i) => [i ? EDG[i] + CH + 3.5 + DEPTH : -FAR, i < CX.length ? e - CH - 3.5 - DEPTH : FAR]);
    for (const sd of [-1, 1]) for (let row = 0; row < 5; row++) for (const [ga, gb] of gaps) { let x = ga; const za = sd * (HALF + DEPTH * (row + 1) + .2), zb = sd * (HALF + DEPTH * (row + 2) - .2), z0 = Math.min(za, zb), z1 = Math.max(za, zb);
      while (x < gb - 1) { let w = 11 + rnd() * 12; if (gb - x - w < 9) w = gb - x; const x0 = x, x1 = x + w; x = x1; if ((row > 0 && !(townBlob(x0, z0) && townBlob(x1, z1) && townBlob(x0, z1) && townBlob(x1, z0))) || (row > 1 && (Math.abs(x0) > 260 || rnd() < .12))) continue;
        const fl = 3 + Math.floor(rnd() * (row ? 12 : 8)), h = GF + fl * FL, L = W.look(++bn, fl > 11), o = { coarse: row < 2 && Math.abs(x0) < 120 ? 2 : 3 };
        W.face(x0, z1, x1, z1, 0, h, L, o); W.face(x1, z0, x0, z0, 0, h, L, o); W.face(x0, z0, x0, z1, 0, h, L, o); W.face(x1, z1, x1, z0, 0, h, L, o); roof(x0, x1, z0, z1, h, bn); } } }
  /* towers further back, over the roofs: the three sides that can be seen from the avenue */
  for (let i = 0; i < (low ? 30 : 56); i++) {
    const x = (rnd() - .5) * 700, z = (rnd() < .5 ? -1 : 1) * (60 + rnd() * 62); if (CX.some(cx => Math.abs(x - cx) < 26) && Math.abs(z) < 140) continue; if (!townBlob(x * 1.06, z * 1.12)) continue;
    const w = 16 + rnd() * 22, d = 16 + rnd() * 22, h = 46 + rnd() * rnd() * 190, L = W.look(++bn, true), o = { coarse: 2 };
    if (z < 0) W.face(x - w / 2, z + d / 2, x + w / 2, z + d / 2, 0, h, L, o); else W.face(x + w / 2, z - d / 2, x - w / 2, z - d / 2, 0, h, L, o);
    W.face(x - w / 2, z - d / 2, x - w / 2, z + d / 2, 0, h, L, o); W.face(x + w / 2, z + d / 2, x + w / 2, z - d / 2, 0, h, L, o);
    if (z < 0) W.face(x + w / 2, z - d / 2, x - w / 2, z - d / 2, 0, h, L, o); else W.face(x - w / 2, z + d / 2, x + w / 2, z + d / 2, 0, h, L, o);   /* the fourth side */
    put('box', 'plain', w, 1.2, d, x, h + .62, z, '#15171c'); if (Math.abs(x) < 170 && Math.abs(z) < 100) solids.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 1.2]);
    if (h > 90) { put('cyl', 'metal', .3, 16, .3, x, h + 8, z, '#3a3d42'); halo(x, h + 16.2, z, '#ff2a1c', 'l', 1); }
  }

  step('buildings');
  /* ---------------- street lamps: tall posts, an arm over the road, a warm pool under each ---------------- */
  const LAMP = '#ffb872';
  const lampAt = [];
  for (const side of [-1, 1]) for (let x = -FAR + 12 + (side > 0 ? 11 : 0); x < FAR; x += 22) {
    if (CX.some(cx => Math.abs(x - cx) < CH + 5)) continue;
    const z = side * (RW + .55); lampAt.push([x, side]);
    at(x, z, side > 0 ? 0 : Math.PI, () => {
      put('cyl', 'metal', .36, .6, .36, 0, .3, 0, '#3f444b'); put('cone', 'metal', .22, 8.4, .22, 0, 4.8, 0, '#4a5058');
      put('box', 'metal', .09, .09, 2.5, 0, 8.95, -1.2, '#4a5058', .1); put('box', 'metal', .34, .13, .78, 0, 9.02, -2.6, '#3f444b'); put('box', 'glow', .26, .03, .58, 0, 8.945, -2.6, '#ffe2b4');
    });
    halo(x, 8.9, side * (RW - 2.05), LAMP, 'l', .9);
    if (Math.abs(x) < LEN + 40) { pool(x, side * (RW - 2.4), 17, 9.5, LAMP, .5, RY + .014); pool(x, side * (RW + 2.3), 11, 4.4, LAMP, .42); }
  }

  step('lamps');
  /* ---------------- the rest of the street, each in its own file ---------------- */
  if (alley) floorAlso.push({ x0: alley.x0 + .5, x1: alley.x1 - .5, z0: Math.min(alley.zf, alley.zf + alley.side * (alley.deep - .8)), z1: Math.max(alley.zf, alley.zf + alley.side * (alley.deep - .8)) });
  /* the benches: press one and you sit, walk off and you stand. yaw 0 faces the piece's own -z; y0: the ground there */
  let mySeat = null, seatClock = 0; const seatM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), _sv = new THREE.Vector3();
  const seat = (x, z, drop = .38, w = .7, y0 = 0) => { const p = world(x, y0, z), f = new THREE.Vector3(0, 0, -1).transformDirection(frame), st = { x: p.x, z: p.z, yaw: Math.atan2(-f.x, -f.z), drop, y: p.y };
    const hit = new THREE.Mesh(block(THREE, w, .7, .6), seatM); hit.position.set(p.x, p.y + .6, p.z); hit.rotation.y = st.yaw; hit.name = 'street-seat'; group.add(hit); keys.push(hit);
    hit.userData = { hover: 0, onSelect: () => { if (!sitAt) return; click(); mySeat = st; sitAt({ x: st.x, z: st.z, yaw: st.yaw, drop: st.drop - st.y, ground: st.y }); } }; return st; };
  const rise = () => { if (!mySeat) return; mySeat = null; standUp(); };
  /* Dec 2026: above the sky (Ray's drone goes that high): no black hole up there, a field of stars without end, made only the first time someone gets there, and it goes along with you */
  { let field = null, earthDisc = null; const cw = new THREE.Vector3(); ticks.push(() => { camera.getWorldPosition(cw); group.worldToLocal(cw); const SR = 800 * (dayBits.sky ? dayBits.sky.scale.x : 1), k = Math.min(1, Math.max(0, (cw.length() - SR * .985) / (SR * .05)));   /* only once you are through the dome of the sky */ if (!field && k <= 0) return;
      if (!field) { const R = Math.max(200, Math.min(1400, camera.far * .8)), mk = (n, sz, seed) => { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, P3 = new Float32Array(n * 3), C3 = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.2832, band = r() < .45, y = band ? (r() + r() + r() - 1.5) * .09 : u, rr = Math.sqrt(1 - y * y); P3.set([Math.cos(a) * rr * R, y * R, Math.sin(a) * rr * R], i * 3); const w = .55 + r() * .45, tint = r(); C3.set(tint < .15 ? [w, w * .85, w * .7] : tint < .3 ? [w * .75, w * .85, w] : [w, w, w], i * 3); }
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P3, 3)); g.setAttribute('color', new THREE.BufferAttribute(C3, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: sz, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = -11; return m; };   /* drawn before the sky, so the dome below covers them */
        field = new THREE.Group(); field.add(mk(low ? 5000 : 14000, low ? 1.6 : 1.3, 11), mk(low ? 300 : 700, low ? 3 : 2.6, 23)); field.name = 'star-field'; field.rotation.set(.55, 0, .35); group.add(field);
        /* and the Earth, as the Artemis II crew photographed it (NASA), hanging out there in the black */ { const et = new THREE.TextureLoader().load(new URL('./land/earth.webp', import.meta.url).href); et.colorSpace = THREE.SRGBColorSpace; et.anisotropy = 8; const D = R * .9, e = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: et, transparent: true, depthWrite: false, fog: false, toneMapped: false })), dir = new THREE.Vector3(.55, .42, -.72).normalize(); e.position.copy(dir).multiplyScalar(D); e.scale.setScalar(D * Math.tan(.11) * 2); e.lookAt(0, 0, 0); e.renderOrder = -10.5; e.raycast = () => {}; earthDisc = e; } }
      if (earthDisc && earthDisc.parent !== group) group.add(earthDisc); if (earthDisc) { earthDisc.position.copy(cw).add(new THREE.Vector3(.55, .42, -.72).normalize().multiplyScalar(earthDisc.scale.x / (2 * Math.tan(.11)))); earthDisc.lookAt(cw); earthDisc.material.opacity = k; earthDisc.visible = k > 0; }
      field.visible = k > 0; if (!field.visible) return; field.position.copy(cw); for (const m of field.children) m.material.opacity = k; }); }
  ticks.push((t, dt) => { if (!mySeat) return; if (K.flightOn && K.flightOn()) { rise(); return; } if ((seatClock += dt) < .25) return; seatClock = 0; camera.getWorldPosition(_sv); if (Math.hypot(_sv.x - mySeat.x, _sv.z - mySeat.z) > .6) rise(); });
  const K = { act, hemi, allRoofs, sideLots, reliefs, seat, get seated() { return mySeat; }, THREE, group, scene, camera, renderer, setYaw, low, tex, rnd, pick, plane, put, at, world, pool, halo, wall, quad, batchTex, dayBits, spots: {}, crossX: HOME_X, dayLift, walls: W, isDay: () => day, solids, alley, cityRect, view, floorAlso, MATS, GEOS, ENV, keys, ticks, click, go, can, locked, unlock, askWord, talkTo, jailed, metro, parts: {}, mayDrive: () => { if (mayDrive()) return true; const p = K.parts.police; if (p && p.arrest) p.arrest(); return false; }, leave, heads, shops, lampAt, FONT, C: CITY, TS, aniso };
  const parts = {}; K.parts = parts;
  /* every street in town can be stood on: the avenue to both ends of the city, and the cross streets (a car may let you out anywhere) */
  floorAlso.push({ x0: cityRect.x0, x1: cityRect.x1, z0: -HALF, z1: HALF }); for (const cx of CX) floorAlso.push({ x0: cx - CH - 3, x1: cx + CH + 3, z0: cityRect.z0, z1: cityRect.z1 });
  /* a voice, in French, where the browser has one (a phone, a computer); the same words are always written too */
  K.veil = arguments[0].veil;   /* the lab's fade to black and back */ K.speak = say;   /* the lab's own voice (voix-lab.js) */ K.isRay = isRay; K.isMilane = isMilane; K.coach = t => { if (!isRay()) say(t); };   /* how to drive it, aloud: not for Ray, who knows */
  if (snowy() && !festive()) bows(K, lampAt.filter(([x]) => Math.abs(x) < LEN + 40).map(([x, side]) => [x, RY + 3.1, side * (RW + .55) + side * .19, side > 0 ? 0 : Math.PI, .9]));
  /* THE GROWING BUBBLE (Dec 2026, bubble.js). You are let in as soon as the town itself stands: the avenue, its side streets, the land and its trees.
     The far country (LATE, below) is made behind your back, one piece between two pictures, in the order it always was, while the bubble grows.
     Not on the Quest 2 nor the old iPads: there everything is made first, as before. The Quest 3 has its own way of drawing it (shellWorld), and its far pieces come less often. */
  const LIST = [['radio', cityRadio], ['shops', shopFronts], ['props', streetThings], ['traffic', traffic], ['xmas', xmas], ['season', citySeason], ['people', people], ['drone', cityDrone], ['park', cityPark], ['sides', citySides], ['coaster', cityCoaster], ['coaster2', cityCoaster2], ['metro', cityMetro], ['scenery', cityScenery], ['forest', cityForest], ['garden', cityGarden], ['wet', wetPlants], ['street', cityStreet], ['rink', cityRink], ['herd', cityHerd], ['farm', cityFarm], ['sky', citySky], ['dino', cityDino], ['car', cityCar], ['bike', cityBike], ['craft', cityCraft], ['riders', cityRiders], ['hoops', cityHoops], ['manor', cityManor], ['cavern', cityCavern], ['base', cityBase], ['works', cityWorks], ['truckstop', truckStop], ['islands', islands], ['reststop', restStop], ['chapel', chapel], ['fieldlife', fieldLife], ['wayside', wayside], ['wayside2', wayside2], ['wayside3', wayside3], ['fires', cityFireworks], ['glows', cityFireflies], ['police', cityPolice], ['noise', cityNoise]], took = { _before: Math.round(performance.now() - born), _steps: steps }; K.took = took;   /* how long each piece took to make, in thousandths of a second (for whoever tunes the arrival) */
  /* where the line world and its bubble run (bubble.js): phones in full detail, the one path that was tried.
     and the Quest 3. ?bulle=1 tries it on a computer, ?bulle=0 turns it off. Never on the light
     versions: there the whole place is made before landing, as before. */
  const QUEST = /OculusBrowser|Quest/.test(navigator.userAgent);
  const BUBBLE = !!(renderer && scene) && (QUEST || !renderer.xr.isPresenting) && !low && !OLD && !globalThis.vrMid && !/[?&]bulle=0/.test(location.search) && (PHONE || QUEST || /[?&]bulle=1/.test(location.search));
  const LATE = !BUBBLE ? new Set() : new Set(['coaster', 'coaster2', 'metro', 'scenery', 'garden', 'wet', 'rink', 'herd', 'farm', 'sky', 'dino', 'craft', 'riders', 'hoops', 'manor', 'cavern', 'base', 'works', 'truckstop', 'islands', 'reststop', 'chapel', 'fieldlife', 'wayside', 'wayside2', 'wayside3', 'fires', 'glows']);
  const fleet = () => { try { if (parts.drone && parts.drone.makeFleet) parts.drone.makeFleet(); } catch (e) { console.warn('city: the airport drones did not build', e); } };   /* the airport is only known once the park is built, and stands there once the aircraft are (city-craft.js) */
  let tmAt = 0; K.tm = n => { const t = performance.now(); if (n) took[n] = Math.round(t - tmAt) + (took[n] || 0); tmAt = t; };   /* a stopwatch the pieces may press as they go (K.took) */
  const mountPart = ([name, make]) => { const t0 = performance.now(); try { parts[name] = make(K) || {}; } catch (e) { console.warn('city: ' + name + ' did not build', e); parts[name] = {}; } took[name] = Math.round(performance.now() - t0); if (name === 'craft' && LATE.has('craft')) fleet(); };
  const late = []; for (const q of LIST) { if (LATE.has(q[0])) late.push(q); else mountPart(q); } took._parts = Math.round(performance.now() - born) - took._before; stepAt = performance.now();
  if (!LATE.has('craft')) fleet();

  /* ---- a word about dizziness: where you arrive, by the drone, by the car ---- */
  { const t = tex(640, 500, (g, w, h) => { g.fillStyle = '#ffe14a'; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = '#1c1c20'; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#1c1c20'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 72px "Arial Black", Impact, Arial, sans-serif'; g.fillText('IMPORTANT', w / 2, 84, w - 60);   /* nothing here names the rides: they are there to be found */
      g.fillStyle = '#b3201c'; g.font = '800 60px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; ['Si tu as mal au cœur', 'durant le jeu,', 'arrête tout de suite', 'et parle à un parent.'].forEach((l, i) => g.fillText(l, w / 2, 186 + i * 82, w - 56)); });
    const sm = new THREE.MeshBasicMaterial({ map: t }), sbk = new THREE.MeshStandardMaterial({ color: '#ffe14a', roughness: .8 }); dayLift(sm);
    const warn = (x, z, yaw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .9), sm); m.position.set(x, RY + 1.5, z); m.rotation.y = yaw; group.add(m); { const bk = new THREE.Mesh(m.geometry, sbk); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); } put('box', 'metal', .07, 1.1, .07, x - Math.sin(yaw) * .03, RY + .55, z - Math.cos(yaw) * .03, '#3a3d44'); };
    warn(HOME_X + 3.9, 7.6, -.25);                                                                         /* where you land in town, a little to the right of the crossing */
    const ds = parts.drone && parts.drone.pad, cs = parts.car && parts.car.home;
    if (ds && alley) warn(alley.x1 - .35, ds.z - alley.side * 2.4, alley.side > 0 ? -Math.PI * .75 : -Math.PI * .25);   /* against the alley wall, by the machine */
    if (cs) warn(cs.x - 2.6, 6.95, .2); }                                                                    /* on the sidewalk by the pink car */
  K.flightOn = () => !!(parts.police && parts.police.busy) || [parts.drone && parts.drone.flight, parts.coaster && parts.coaster.ride, parts.car && parts.car.ride, parts.bike && parts.bike.ride, parts.rink && parts.rink.ride, parts.craft && parts.craft.ride, parts.coaster2 && parts.coaster2.ride].some(f => f && f.on);
  /* ---------------- make the batches and the instances ---------------- */
  Object.assign(shade.uShade, {}); { const q = sunShade(THREE, { x0: -250, x1: 250, z0: -135, z1: 135, solids, sun: SUN, step: low ? 1 : .7 }); for (const n of Object.keys(shade)) shade[n].value = q[n].value; } for (const n of ['plain', 'metal', 'paint', 'snow']) inShade(MATS[n]);
  /* heaped snow: no two lumps alike, its grain laid by where it is in the world, a little blue where it is hollow, dirt low down */
  { const m = MATS.snow, was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { was(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n\tvec3 snW = ( instanceMatrix * vec4( position, 1.0 ) ).xyz; float snK = sin( snW.x * 5.1 + snW.y * 3.0 ) * cos( snW.z * 4.3 ) * .5 + sin( snW.x * 11.3 + snW.z * 9.7 ) * .28 + sin( snW.z * 21.0 - snW.x * 17.0 + snW.y * 13.0 ) * .14; transformed *= 1.0 + snK * .16;\n#endif').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_NORMALMAP\n\tvNormalMapUv = vShP.xz * .55 + vShP.y * vec2( .31, .43 );\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tfloat snL = smoothstep( .0, .3, vShP.y + .1 ); diffuseColor.rgb *= mix( vec3( .74, .76, .8 ), vec3( .97, .985, 1.0 ), snL );'); }; m.customProgramCacheKey = () => key + 'snow'; } W.shade(shade);
  const nWall = W.build();
  const glowT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  /* what the parts asked for (quads off a sheet, the four shapes, pools and halos of light) becomes meshes here: once for the town, and again, for what is
     new only, each time a piece of the far country has been made (the growing bubble, below) */
  const made = { b: {}, l: {}, p: 0, h: { s: 0, m: 0, l: 0 } };
  const flush = () => {
    for (const [key, B] of Object.entries(batches)) { const from = made.b[key] || 0, n = B.p.length / 3; if (n <= from) continue; const t = batchTex[key]; if (!t) continue; made.b[key] = n;
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(from ? B.p.slice(from * 3) : B.p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(from ? B.u.slice(from * 2) : B.u, 2));
      const lit = key === 'xmas';   /* the decorations glow of themselves, with clear glass between their tubes */
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, polygonOffset: key === 'ads', polygonOffsetFactor: -2, polygonOffsetUnits: -8, transparent: lit, depthWrite: !lit, toneMapped: !lit })); m.frustumCulled = false; if (lit) m.renderOrder = 4; group.add(m); if (key !== 'ads' && !lit) dayBits.tint.push([m.material, 2.3]); }
    for (const [key, arr] of Object.entries(lists)) { const from = made.l[key] || 0; if (arr.length <= from) continue; made.l[key] = arr.length;
      const [mat, shape] = key.split('|'), im = new THREE.InstancedMesh(shape === 'box' && mat === 'paint' ? GEOS.flat : GEOS[shape], MATS[mat], arr.length - from);
      for (let i = from; i < arr.length; i++) { im.setMatrixAt(i - from, arr[i].m); im.setColorAt(i - from, arr[i].c); }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; if (mat === 'glass') im.renderOrder = 2; group.add(im); }
    if (pools.length > made.p) { const from = made.p; made.p = pools.length; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), pools.length - from);
      for (let i = from; i < pools.length; i++) { const [x, y, z, sx, sz, c] = pools[i]; im.setMatrixAt(i - from, _m.compose(_p.set(x, y, z), _q.identity(), _s.set(sx, 1, sz))); im.setColorAt(i - from, c); } im.frustumCulled = false; im.renderOrder = 1; group.add(im); dayBits.night.push(im); }
    for (const [size, arr] of Object.entries(halos)) { const from = made.h[size]; if (arr.length <= from) continue; made.h[size] = arr.length;
      const geo = new THREE.BufferGeometry(), p = [], c = []; for (let i = from; i < arr.length; i++) { const [x, y, z, col] = arr[i]; p.push(x, y, z); c.push(col.r, col.g, col.b); }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowT, size: { s: .26, m: 2.2, l: 5.5 }[size], vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true }));
      pts.frustumCulled = false; pts.renderOrder = 3; pts.userData.halo = 1; group.add(pts); dayBits.night.push(pts); } };
  /* what stands on the ground, as footprints [x, z, half width, half depth, …]: whoever walks in the street can go round it (city-police.js) */
  { const F = []; for (const arr of Object.values(lists)) for (const o of arr) { const e = o.m.elements, hy = (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])) / 2; if (e[13] + hy < .34 || e[13] - hy > 1.75) continue; const hx = (Math.abs(e[0]) + Math.abs(e[4]) + Math.abs(e[8])) / 2, hz = (Math.abs(e[2]) + Math.abs(e[6]) + Math.abs(e[10])) / 2; if (hx < 6 && hz < 6) F.push(e[12], e[14], hx, hz); } F.push(...(K.standing || [])); K.things = new Float32Array(F); }
  flush();
  { const hid = unseen(K); parts.unseen = hid; ticks.push(hid.tick); }   /* what nobody can see is not drawn */

  /* ---------------- coming and going ---------------- */
  /* ---------------- day and night ---------------- */
  /* By day: a blue sky and a sun where the moon was, real light on the road, the cars and the people, the painted walls
     brightened, and everything that is only light (pools, halos, stars, headlight beams) put away. The choice is kept on
     this device ('vrlab.ville.light'), so the sun/moon key in the dressing room sets it for those without a controller.
     It is day unless you chose the night. */
  let day = true, dayT = null;
  const readDay = dayOf;
  const fogFor = on => { if (!scene.fog) return; const w = snowy(); scene.fog.color.set(on ? (w ? 0xcfe0e0 : 0xb9c6d6) : w ? 0x163541 : 0x0c1020); const f = on ? view.fogDay : view.fogNight; scene.fog.near = f[0] * (w ? .25 : 1); scene.fog.far = f[1] * (w ? .62 : 1); };
  let nNight = 0, nTint = 0;   /* how much of the day's lists has been given the hour it is (dayLate) */
  const setDay = on => { day = !!on;
    const winter = snowy(); if (on && !dayT && winter) dayT = winterSky(THREE, low || PHONE ? 2048 : 4096); if (on && !dayT) { dayT = photo(THREE, FLAT ? 'sky-clair' : 'sky-day', { aniso: 2, max: PHONE || low ? 2048 : 4096 }); dayT.wrapT = THREE.ClampToEdgeWrapping; const k = 792 / 1536; dayT.repeat.set(1, 1 / k); dayT.offset.set(.5947 - .554, -(1 - k) / k); }   /* a real sky, turned so that its sun stands where ours does */
    for (const o of dayBits.night) { o.visible = !on || (winter && !!o.userData.halo); if (o.userData.halo) o.material.opacity = on ? .4 : 1; } for (const o of dayBits.stars || []) { o.material.opacity = winter ? .35 : 1; } for (const [m, k] of dayBits.tint) m.color.setScalar(on ? k : 1); W.setDay(on); dayU.value = on ? 1 : 0;
    if (moonDiscG) moonDiscG.visible = !on;
    dayBits.sky.material.map = on ? dayT : dayBits.skyT; dayBits.sky.material.toneMapped = !on; dayBits.sky.material.needsUpdate = true; dayRing.value = on ? 1 : 0;
    hemi.color.set(on ? 0xdcebff : 0x9fb2e6); hemi.groundColor.set(on ? 0xa09a8e : 0x6a4f38); hemi.intensity = on ? 1.55 : (low ? 1.25 : 1.1); moon.position.set(...(on ? SUN : [40, 90, -70])); moon.color.set(on ? 0xfff0dc : 0xb9cdff); moon.intensity = on ? 3.6 : .55; shade.uShadeOn.value = on ? 1 : .25; envSwap(ENV, on ? ENV_D : ENV_N);
    if (winter) { if (on) { hemi.color.set(0xd4ecf2); hemi.groundColor.set(0xb9c2cc); hemi.intensity = 1.5; moon.color.set(0xffecd2); moon.intensity = 1.75; shade.uShadeOn.value = .5; } else { hemi.color.set(0x8fc0d0); hemi.groundColor.set(0x6e6250); hemi.intensity = low ? 1.5 : 1.35; } }
    nNight = dayBits.night.length; nTint = dayBits.tint.length;
    if (live) fogFor(on); };
  /* what a late piece of the country adds to the day's lists gets the hour it is, without the whole change of light being done again */
  const dayLate = () => { const winter = snowy(); for (; nNight < dayBits.night.length; nNight++) { const o = dayBits.night[nNight]; o.visible = !day || (winter && !!o.userData.halo); if (o.userData.halo) o.material.opacity = day ? .4 : 1; } for (; nTint < dayBits.tint.length; nTint++) { const [m, k] = dayBits.tint[nTint]; m.color.setScalar(day ? k : 1); } };
  let live = false, keep = null, backAt = null, pinned = false, dark = false;
  K.nightFor = on => { dark = on; const want = on ? false : readDay(); if (want !== day) { setDay(want); fogFor(day); } };   /* night for a while, for a show: your own choice comes back after it */
  const settle = () => {   /* the night air and a long view, put back when you leave */
    keep = { far: camera.far, cnear: camera.near, near: scene.fog ? scene.fog.near : 0, color: scene.fog ? scene.fog.color.getHex() : 0 };
    camera.far = view.far; camera.near = view.near;   /* a long view needs the near plane further out, or far walls shimmer */ camera.updateProjectionMatrix(); setDay(readDay()); fogFor(day);
  };
  const unsettle = () => { if (!keep) return; camera.far = keep.far; camera.near = keep.cnear; camera.updateProjectionMatrix(); if (scene.fog) { scene.fog.color.setHex(keep.color); scene.fog.near = keep.near; } keep = null; };
  step('after'); took._head = Math.round(performance.now() - born);
  /* ---------------- arriving: the line world and the growing bubble (bubble.js) ---------------- */
  const LW = BUBBLE ? lineWorld({ THREE, renderer, scene, camera, shell: QUEST }) : null; let lateAt = 0, lateWait = 8, landed = 0;
  const pending = () => lateAt < late.length; K.pending = pending;
  /* one more piece of the far country: made, its quads and shapes turned into meshes, given the hour it is, and, where the bubble has not reached it yet, drawn as lines only */
  const lateOne = () => { const n0 = group.children.length; mountPart(late[lateAt++]); flush(); dayLate(); if (LW && LW.on) LW.hold(group.children.slice(n0)); if (parts.unseen && parts.unseen.again) parts.unseen.again(); };
  /* somebody asks for a place out there before it is made (the map, a door of the subway, a jump): the rest of the country is made at once */
  const need = () => { while (pending()) lateOne(); };
  /* the whole town waits for the bubble too: its first picture is lines only, and what it is made of goes to the chip as the bubble reaches it */
  const arrive = () => { landed++; if (LW && LW.begin(landed > 1 || !late.length ? { start: 10, double: .55, far: view.far } : { start: 5, double: 1.25, far: view.far })) LW.hold(group.children); };
  ticks.push((t, dt) => { if (LW && LW.on) LW.tick(dt, pending() ? 380 + (view.far - 380) * .9 * lateAt / late.length : 1e9);   /* the horizon comes last, as the country gets made */
    if (pending() && --lateWait <= 0) { lateOne(); lateWait = QUEST ? 12 : 2; } });
  function update(t, dt, hovered, ray, held) {
    if (!live) { live = true; settle(); arrive(); }
    for (const f of ticks) f(t, dt, hovered, ray, held);
  }
  return {
    group, console: keys, update,
    arm: async () => { if (parts.noise.start) parts.noise.start(); },
    allOff: () => { live = false; if (LW) LW.end(); rise(); unsettle(); if (parts.noise.stop) parts.noise.stop(); for (const q of Object.values(parts)) if (q && q.reset) q.reset(); },
    hud: 'Centre-ville · vise une porte et appuie pour entrer · Y (manette gauche ou clavier) : jour / nuit',
    map(names) { return this._map ??= cityMap(K, { spotOf: k => this.spotOf(k), names }); },
    toggleDay() { if (dark || ruled(true)) return day; setDay(!day); keepDay(day); click(); return day; },
    syncDay() { if (!dark && dayOf() !== day) { setDay(dayOf()); fogFor(day); } },   /* Ray changed it, or came, or went */
    get start() { return backAt || { x: HOME_X, z: 8.3, yaw: 0 }; },
    /* back out of a door: you stand on the sidewalk in front of it, for the next few seconds' worth of arriving */
    /* arrive somewhere in particular (the alley's pad, for the one who knows): { x, z, yaw } */
    get fires() { return parts.fires; }, get droneOn() { return !!(parts.drone && parts.drone.flight && parts.drone.flight.on); }, get radio() { return K.radio; }, get droneSpot() { return parts.drone && parts.drone.spot; }, get carSpot() { return parts.car && parts.car.spot; }, get view() { return (parts.craft && parts.craft.view) || 0; }, swapView() { return !!(parts.craft && parts.craft.swap && parts.craft.swap()); }, get seatAt() { return parts.craft && parts.craft.seatAt; }, get riding() { const one = (q, k, s) => q && q.on ? { k, yaw: s.yaw, roll: s.roll } : null, p = parts; return one(p.craft && p.craft.ride, p.craft && p.craft.ride && p.craft.ride.state.k, (p.craft && p.craft.ride && p.craft.ride.state) || {}) || one(p.drone && p.drone.flight, 'drone', (p.drone && p.drone.flight && p.drone.flight.state) || {}) || one(p.car && p.car.ride, 'auto', (p.car && p.car.ride && p.car.ride.state) || {}) || one(p.bike && p.bike.ride, 'velo', (p.bike && p.bike.ride && p.bike.ride.state) || {}); }, getOut() { for (const k of ['coaster', 'coaster2', 'car', 'bike', 'rink', 'craft', 'drone']) { const q = parts[k], f = q && (q.ride || q.flight); if (!f || !f.on) continue; if (q.out) q.out(); else f.state.quit = true; return true; } return false; }, stopRides() { for (const q of [parts.coaster, parts.coaster2, parts.car, parts.bike, parts.rink, parts.craft, parts.drone]) if (q && q.reset) try { q.reset(); } catch (_) {} }, arriveAt(st) { backAt = st; pinned = true; setTimeout(() => { backAt = null; pinned = false; }, 4000); },
    /* places out in the country that the map can take you to */
    spotOf(k) { const c = parts.craft, ws = (parts.works && parts.works.spots) || {}, p = { orbite: () => parts.base && parts.base.spot, fusee: () => parts.base && parts.base.spot, hopital: () => ws.hopital, caserne: () => ws.caserne, chantier: () => ws.chantier, manoir: () => parts.manor && parts.manor.spot, cavernes: () => parts.cavern && parts.cavern.spot, caverne: () => parts.cavern && parts.cavern.spot, ferme: () => K.farmSpots && K.farmSpots.ferme, grange: () => K.farmSpots && K.farmSpots.grange, fermette: () => K.farmSpots && K.farmSpots.fermette, patinoire: () => parts.rink && parts.rink.spot, feux: () => parts.fires && parts.fires.spot, aeroport: () => K.airport && { x: K.airport.x + 6, z: K.airport.z + 24, yaw: 0 }, aerogare: () => K.airport && { x: K.airport.x + K.airport.w / 2 - 18, z: K.airport.z - K.airport.d / 2 - 9 + 7.5, yaw: 0 }, tour: () => K.airport && { x: K.airport.x + K.airport.w / 2 - 12, z: K.airport.z - K.airport.d / 2 - 10.2 + 4.5, yaw: 0 }, quai: () => c && c.docks && c.docks[2] && { x: c.docks[2].hx, z: c.docks[2].hz, yaw: c.docks[2].yaw }, anneaux: () => parts.hoops && parts.hoops.at && { x: parts.hoops.at.x + 4, z: parts.hoops.at.z + 4.5, yaw: .72 }, belvedere: () => { const s = K.metroSpots && K.metroSpots.belvedere; return s && { x: 336, z: -1169, yaw: -2.87 }; } }[k]; if (pending() && /^(aeroport|aerogare|tour|quai|belvedere)$/.test(k)) { need(); return this.spotOf(k); } const s = p ? p() : null; if (!s && p && pending()) { need(); return this.spotOf(k); } return s; },
    comingBack(from) { if (pinned) return; if (from === 'manoir' || from === 'caverne' || from === 'hopital' || from === 'orbite' || from === 'grange' || from === 'fermette') { backAt = this.spotOf(from); setTimeout(() => { backAt = null; }, 4000); return; } const s = shops.find(o => o.id === from || (o.S && o.S.go === from)); if (s && s.door) { backAt = { x: s.door.x, z: s.zf - s.side * 2.2, yaw: s.side > 0 ? 0 : Math.PI }; setTimeout(() => { backAt = null; }, 4000); } },
    floor: { w: LEN * 2, d: HALF * 2, margin: .5, also: floorAlso },   /* also: pockets off the main floor (the alley; whatever the parts add) */
    /* the police are having a word: you stay where you are */
    get stay() { return !!(parts.police && parts.police.busy); }, get noTeleport() { return this.stay; },
    /* whatever is carrying you: the coaster while you ride it, otherwise the drone */
    get flight() { for (const q of [parts.coaster, parts.coaster2, parts.car, parts.bike, parts.rink, parts.craft]) if (q && q.ride && q.ride.on) return q.ride; return parts.drone && parts.drone.flight; },
    follow(what, v) { if (what !== 'ville:fusee') return; if (!parts.base) need(); if (parts.base && parts.base.follow) parts.base.follow(v); },
    surface: id => { if (!parts.metro) need(); return parts.metro.spot(id); }, _K: K, _bubble: LW, _need: need, _shops: shops, _parts: parts, _walls: nWall,
  };
}
