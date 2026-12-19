/* ---------------------------------------------------------------------------
   IRON WORKS GYM — open 24 hours, behind the yellow sign on the avenue.

   Rubber floor, a strip of turf, a wall of mirror, treadmills with their
   belts running, bikes, a rack of dumbbells, benches, a squat rack with a
   loaded bar, plates on their tree, kettlebells, a cable machine, a heavy bag
   that swings, lockers, a water cooler, a clock that tells the real time.
   --------------------------------------------------------------------------- */
import { playIn } from './room-games.js';
import { roomKit } from './room-kit.js';
const BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';

export function mount(ctx) {
  const R = roomKit(ctx, 113), { THREE, group, low, tex, plane, basic, lit, put, at, world, pool, halo, rnd, pick, ticks } = R;
  const W = 15, D = 16, H = 4.2, hw = W / 2, hd = D / 2, IRON = '#3a3c42', YEL = '#ffd21f', STEEL = '#b9bcc0';
  const floorT = tex(256, 256, (g, S) => { g.fillStyle = '#2e3034'; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) { g.fillStyle = pick(['rgba(120,130,140,.5)', 'rgba(255,210,31,.35)', 'rgba(60,64,70,.6)']); g.fillRect(rnd() * S, rnd() * S, 1.6, 1.6); } g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(0, 0, S, S); }, W, D);
  const wallT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#6a6c72'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 8 + rnd() * 30, 2 + rnd() * 6); } g.fillStyle = YEL; g.fillRect(0, h * .72, w, 10); g.fillStyle = '#34363b'; g.fillRect(0, h * .72 + 10, w, h); });
  const nameT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#6a6c72'; g.fillRect(0, 0, w, h); g.fillStyle = YEL; g.fillRect(0, h * .72, w, 10); g.fillStyle = '#34363b'; g.fillRect(0, h * .72 + 10, w, h); g.fillStyle = YEL; g.textAlign = 'center'; g.font = `900 150px ${BLACK}`; g.fillText('LA FORGE', w / 2, 190, w - 60); g.fillStyle = '#e9e6dc'; g.font = `900 54px ${BLACK}`; g.fillText('PLUS FORT CHAQUE JOUR', w / 2, 280); });
  const mirrorT = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5a6068'); gr.addColorStop(.5, '#3a3e44'); gr.addColorStop(1, '#6a7078'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(i * 70, 0); g.lineTo(i * 70 + 30, 0); g.lineTo(i * 70 - 60, h); g.lineTo(i * 70 - 90, h); g.fill(); } g.fillStyle = '#17181b'; for (let x = 0; x <= w; x += w / 6) g.fillRect(x - 2, 0, 4, h); });
  R.shell(W, D, H, { floor: lit(floorT, { roughness: .9 }), ceil: new THREE.MeshStandardMaterial({ color: '#101113', roughness: 1 }), wall: lit(wallT), walls: { n: lit(nameT), w: new THREE.MeshStandardMaterial({ map: mirrorT, roughness: .12, metalness: .85, envMap: R.ENV, envMapIntensity: 1.6 }) } });
  /* the wall of mirror: panels with a thin joint between them */
  R.mirror({ w: D - .3, h: H - .7, x: -hw + .03, y: H / 2 + .05, z: 0, ry: Math.PI / 2, reach: 12, over: tex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(20,24,28,.75)'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(w * i / 6, 0); g.lineTo(w * i / 6, h); g.stroke(); } }) });
  { const h = new THREE.HemisphereLight(0xeef4ff, 0x8a8e96, low ? 2.4 : 2.1); group.add(h); R.lamp(h); }
  for (let x = -5; x <= 5; x += 5) for (let z = -5.5; z <= 5.5; z += 3.6) { put('box', 'glow', 1.6, .04, .22, x, H - .05, z, '#eef4ff'); halo(x, H - .1, z, '#dfe8ff', 'l', .3); pool(x, .012, z, 5, 4, '#dfe8ff', .16); }
  plane(2.2, D - 1.5, lit(tex(128, 512, (g, w, h) => { g.fillStyle = '#2f6a34'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '90,170,80' : '20,60,24'},.5)`; g.fillRect(rnd() * w, rnd() * h, 1, 3); } g.fillStyle = 'rgba(255,255,255,.85)'; for (let y = 16; y < h; y += 62) g.fillRect(0, y, w, 3); }), { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), 5.6, .006, 0, 0, -Math.PI / 2);   /* the turf lane */

  /* ---- cardio along the back wall, facing the name ---- */
  const belts = [];
  for (let i = 0; i < 4; i++) at(-5.2 + i * 1.5, -hd + 2.6, 0, () => { put('treadmill', 'prop', 1, 1, 1, 0, 0, 0, i % 2 ? '#39e6ff' : '#7dff9a'); /*put('box', 'plain', .8, .34, .08, 0, 1.42, -.92, IRON, .5); */
    const w = world(0, .245, .15); belts.push(w); if (i === 1) R.guy(0, .2, 0, { walk: 1.7, y: .24, id: 'f6', talk: 0 }); });
  for (let i = 0; i < 3; i++) at(1.6 + i * 1.3, -hd + 2.4, 0, () => { put('exbike', 'prop', 1, 1, 1, 0, 0, 0, ['#b3201c', '#1f5fae', '#f2c230'][i]); R.seat(0, .3, 0, .3, .4); });   /* up in the saddle */
  /* ---- free weights: the rack, benches, the squat rack, plates, kettlebells ---- */
  at(-hw + .55, 1.5, Math.PI / 2, () => { for (let r = 0; r < 2; r++) { put('box', 'metal', 4.4, .05, .4, 0, .45 + r * .5, r * -.12, IRON, -.35); for (let i = 0; i < 10; i++) { const s = .1 + (r * 10 + i) * .006, x = -2 + i * .44; put('dumbbell', 'prop', s * 12, s * 12, 1.05, x, .55 + r * .5, r * -.12, YEL); } } for (const dx of [-2.2, 2.2]) put('box', 'metal', .06, 1.1, .5, dx, .55, 0, IRON); });
  const bench = (x, z, ry, inc = 0) => at(x, z, ry, () => { put('box', 'plain', .32, .08, 1.2, 0, .48, 0, '#101012', inc); put('box', 'metal', .06, .44, .06, 0, .22, -.45, IRON); put('box', 'metal', .06, .44, .06, 0, .22, .45, IRON); put('box', 'metal', .5, .04, .06, 0, .02, -.45, IRON); put('box', 'metal', .5, .04, .06, 0, .02, .45, IRON); R.seat(0, 0, Math.PI / 2, .36); });
  bench(-4.4, .2, .3); bench(-4.2, 2.6, -.2); bench(-1.6, 1.6, Math.PI / 2, .0);
  const plate = (x, y, z, d, c, rx = 0, rz = Math.PI / 2) => put('weight', 'prop', .045, d, d, x, y, z, c);
  at(-.6, -2.2, 0, () => { for (const dx of [-.62, .62]) { put('box', 'metal', .08, 2.4, .08, dx, 1.2, .5, IRON); put('box', 'metal', .08, 2.4, .08, dx, 1.2, -.5, IRON); put('box', 'metal', .08, .08, 1.08, dx, 2.36, 0, IRON); put('box', 'metal', .08, .08, 1.3, dx, .04, 0, IRON); put('box', 'metal', .1, .06, .2, dx, 1.45, -.44, YEL); } put('box', 'metal', 1.3, .08, .08, 0, 2.36, .5, IRON);
    put('cyl', 'metal', .03, 2.2, .03, 0, 1.5, -.44, STEEL, 0, 0, Math.PI / 2); for (const sx of [-1, 1]) { plate(sx * .78, 1.5, -.44, .45, '#b3201c'); plate(sx * .83, 1.5, -.44, .45, '#1f5fae'); plate(sx * .88, 1.5, -.44, .36, YEL); put('cyl', 'metal', .06, .06, .06, sx * .93, 1.5, -.44, STEEL, 0, 0, Math.PI / 2); } });
  at(1.6, -1.2, 0, () => { put('cyl', 'metal', .08, 1.3, .08, 0, .65, 0, IRON); put('cyl', 'metal', .7, .04, .7, 0, .02, 0, IRON); [['#b3201c', .45], ['#1f5fae', .45], [YEL, .36], ['#19a35a', .3], ['#e9e6dc', .22]].forEach(([c, d], i) => { for (const s of [-1, 1]) for (let k = 0; k < 2; k++) put('weight', 'prop', .045, d, d, s * (.12 + k * .05), .3 + i * .22, 0, c); }); });
  for (let i = 0; i < 7; i++) { const s = .16 + i * .018, x = -3.2 + i * .42, z = 5.2; put('kettlebell', 'prop', s, s, s, x, 0, z, i % 2 ? '#101012' : '#b3201c'); }
  for (let i = 0; i < 4; i++) put('sph', 'plain', .34, .34, .34, 1.2 + i * .42, .17, 5.4, pick(['#1f5fae', '#b3201c', '#19a35a', YEL]));
  for (let i = 0; i < 3; i++) put('cyl', 'plain', .16, .62, .16, 3.4 + i * .2, .09 + (i % 2) * .16, 5.6, pick(['#6b2a6e', '#2c5a6a', '#e84a7a']), 0, 0, Math.PI / 2);
  /* the cable machine, and the lockers by the door */
  at(3.2, -3.4, 0, () => { for (const dx of [-.9, .9]) { put('box', 'metal', .1, 2.3, .1, dx, 1.15, 0, IRON); for (let k = 0; k < 9; k++) put('box', 'metal', .26, .07, .16, dx, .3 + k * .085, .14, k < 4 ? YEL : '#2a2b2f'); put('cyl', 'metal', .1, .04, .1, dx, 2.2, .16, STEEL, 0, 0, Math.PI / 2); put('cyl', 'plain', .006, 1.3, .006, dx, 1.5, .2, '#111'); put('box', 'plain', .14, .03, .03, dx, .84, .2, '#111'); } put('box', 'metal', 1.9, .1, .1, 0, 2.3, 0, IRON); put('box', 'metal', 1.9, .06, .5, 0, .03, 0, IRON); });
  for (let i = 0; i < 8; i++) { const x = hw - .28, z = 2.2 + i * .46; put('box', 'metal', .5, 1.9, .44, x, .95, z, i % 2 ? '#2a4a6a' : '#27405a'); put('box', 'metal', .02, .14, .2, x - .26, 1.5, z, '#111'); put('box', 'metal', .02, .06, .03, x - .26, 1.0, z + .14, STEEL); }
  put('cooler', 'prop', 1.1, 1.05, 1.1, hw - .4, 0, 1.4, '#e9e6dc', 0, Math.PI / 2); put('bottle5', 'glass', 1.1, 1.1, 1.1, hw - .4, 1.0, 1.4, '#9fd8ff'); put('box', 'plain', 1.6, .4, .5, hw - 1.2, .2, 6.6, IRON); for (const dx of [-.5, 0, .5]) R.seat(hw - 1.2 + dx, 6.6, Math.PI / 2, .44);
  /* ---- the heavy bag swings; the belts run; the clock is right ---- */
  const bag = new THREE.Group(); bag.position.set(4.6, H, 3.6 - 6); group.add(bag); { const m = new THREE.MeshStandardMaterial({ color: '#7a1418', roughness: .6 }), b = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, 1.15, 16), m); b.position.y = -2.0; const c = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.45, 6), new THREE.MeshStandardMaterial({ color: '#888', metalness: 1, roughness: .3 })); c.position.y = -.72; bag.add(b, c); }
  const beltT = tex(64, 256, (g, w, h) => { g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 3); }, 1, 2);
  playIn(R, 'gym'); R.build();
  const beltM = new THREE.MeshBasicMaterial({ map: beltT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }); for (const w of belts) plane(.54, 1.56, beltM, w.x, w.y, w.z, 0, -Math.PI / 2);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cg = cv.getContext('2d'), ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; plane(.9, .9, new THREE.MeshBasicMaterial({ map: ct, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), 0, 3.3, hd - .03, Math.PI);
  let sec = -1; ticks.push((t, dt) => { bag.rotation.x = Math.sin(t * 1.7) * .07; bag.rotation.z = Math.sin(t * 1.1 + 1) * .05; beltT.offset.y = (t * 1.2) % 1;
    const d = new Date(), s = d.getSeconds(); if (s === sec) return; sec = s; cg.clearRect(0, 0, 256, 256); cg.fillStyle = '#f4f1e6'; cg.beginPath(); cg.arc(128, 128, 122, 0, 7); cg.fill(); cg.lineWidth = 8; cg.strokeStyle = '#17181b'; cg.stroke(); cg.fillStyle = '#17181b'; for (let i = 0; i < 12; i++) { cg.save(); cg.translate(128, 128); cg.rotate(i * Math.PI / 6); cg.fillRect(-3, -112, 6, i % 3 ? 12 : 24); cg.restore(); }
    const hand = (a, len, wd, c) => { cg.save(); cg.translate(128, 128); cg.rotate(a); cg.fillStyle = c; cg.fillRect(-wd / 2, -len, wd, len + 12); cg.restore(); }; hand((d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, 62, 9, '#17181b'); hand(d.getMinutes() * Math.PI / 30, 92, 6, '#17181b'); hand(s * Math.PI / 30, 100, 2.5, '#b3201c'); ct.needsUpdate = true; });
  R.exitDoor(-2, hd - .04, Math.PI, { color: '#2c2d31' });
  /* a muffled four-on-the-floor from the speakers, and the hum of the belts */
  let live = false, beat = 0, step = 0; R.starts.push(() => { live = true; R.audio(); }); R.stops.push(() => { live = false; });
  R.radio('gym');
  ticks.push((t, dt) => { if (!live || R.streamed || (beat -= dt) > 0) return; beat += .25; if (beat < 0) beat = .25; const a = R.audio(); if (!a) return; const { ac, out } = a, now = ac.currentTime, k = step++ % 16;
    if (k % 4 === 0) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, now); o.frequency.exponentialRampToValueAtTime(42, now + .14); g.gain.setValueAtTime(.09, now); g.gain.exponentialRampToValueAtTime(.001, now + .2); o.connect(g).connect(out); o.start(now); o.stop(now + .22); }
    if (k % 2 === 1 || k === 6) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; o.type = 'sawtooth'; o.frequency.value = [55, 55, 65.4, 49][Math.floor(step / 16) % 4] * (k === 6 ? 2 : 1); g.gain.setValueAtTime(.03, now); g.gain.exponentialRampToValueAtTime(.001, now + .2); o.connect(f).connect(g).connect(out); o.start(now); o.stop(now + .22); } });
  return R.api({ hud: 'Gym La Forge · les bancs sont là pour s’asseoir · la porte derrière toi ramène à la rue', start: { x: -2, z: hd - 1.8, yaw: 0 } });
}
