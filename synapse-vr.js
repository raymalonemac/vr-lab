/* ---------------------------------------------------------------------------
   SYNAPSE in the room — the instrument that stands in the studio.

   The engine (synapse-engine.js) knows harmony and sound and nothing about
   a screen. This module knows the room and nothing about harmony beyond
   what it asks the engine for. Nothing in index.html learns either: it
   calls mount() with a place to put it.

   The layout follows the 2D app: seven neurons in a ring, in the order
   [0,4,1,5,2,6,3], so each neighbour is a fifth away and the colours flow
   round the ring rather than jumping about. The same links are drawn
   between them, the scale's neighbours plus the four the app adds by hand.
   --------------------------------------------------------------------------- */

import { Harmony, rgbOfPc } from './synapse-engine.js';

export const ORDER = [0, 4, 1, 5, 2, 6, 3];

/* the ring, then the four extra threads the 2D app strings across it */
export const LINKS = (() => {
  const out = [];
  for (let i = 0; i < 7; i++) out.push([ORDER[i], ORDER[(i + 1) % 7]]);
  return out.concat([[6, 0], [3, 4], [5, 0], [1, 3]]);
})();

export const RING = {
  r: 1.6,          /* far enough to stand inside and turn */
  y: 1.30,         /* a little below eye height, so you look slightly down */
  lift: 0.17,      /* the ring is not flat: the 2D app wobbles it too */
  orb: 0.115
};

/* where a neuron sits, in the instrument's own space */
export function seatOf(slot) {
  const a = slot * Math.PI * 2 / 7;
  return {
    x: Math.sin(a) * RING.r,
    y: RING.y + RING.lift * Math.sin(a * 2 + 0.6),
    z: -Math.cos(a) * RING.r,
    a
  };
}

export function mount({ THREE, scene, at, key = 0, mode = 'major' }) {
  const group = new THREE.Group();
  group.position.set(at.x, 0, at.z);
  scene.add(group);

  const orbGeo = new THREE.SphereGeometry(RING.orb, 40, 28);
  const linkGeo = new THREE.CylinderGeometry(0.006, 0.006, 1, 7, 1, true);

  /* one pale material for every thread: the colour lives in the orbs, and
     a thread that tried to be two colours at once would only muddy them */
  const linkMat = new THREE.MeshBasicMaterial({
    color: 0x9fb0c4, transparent: true, opacity: 0.34
  });

  const neurons = ORDER.map((deg, slot) => {
    const seat = seatOf(slot);
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.30, metalness: 0.0, envMapIntensity: 0.4
    });
    const mesh = new THREE.Mesh(orbGeo, mat);
    mesh.position.set(seat.x, seat.y, seat.z);
    group.add(mesh);
    return { deg, slot, seat, mesh, mat, chord: null, rgb: [200, 200, 255], lit: 0 };
  });

  const byDeg = new Map(neurons.map(n => [n.deg, n]));

  /* the threads, laid between the seats once: the ring does not move */
  const links = LINKS.map(([a, b]) => {
    const A = byDeg.get(a).mesh.position, B = byDeg.get(b).mesh.position;
    const m = new THREE.Mesh(linkGeo, linkMat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.scale.y = A.distanceTo(B);
    m.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3().subVectors(B, A).normalize()
    );
    group.add(m);
    return m;
  });

  /* a circle on the floor under the ring, the same language as the lab's
     inlay, so the instrument reads as belonging to the room */
  const inlay = new THREE.Mesh(
    new THREE.RingGeometry(RING.r - 0.03, RING.r - 0.018, 140),
    new THREE.MeshBasicMaterial({ color: 0x0e7a6e, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  inlay.rotation.x = -Math.PI / 2;
  inlay.position.y = 0.004;
  group.add(inlay);

  /* Ask the engine what each neuron is, and take its colour from the same
     hue wheel the 2D app uses, so a chord looks the same in both. */
  function retune(k = key, md = mode) {
    key = k; mode = md;
    neurons.forEach(n => {
      n.chord = Harmony.chord(key, mode, n.deg);
      n.rgb = rgbOfPc(n.chord.rootPc, n.chord.quality);
      const [r, g, b] = n.rgb.map(v => v / 255);
      n.mat.color.setRGB(r * 0.22, g * 0.22, b * 0.22);
      n.mat.emissive.setRGB(r, g, b);
      n.mat.emissiveIntensity = 0.62;
    });
  }
  retune(key, mode);

  /* Breathing, so the ring is alive before anything is touched. Each
     neuron on its own phase, or seven lamps blinking together would look
     like a fault rather than a pulse. */
  function update(t) {
    neurons.forEach(n => {
      const breath = 0.52 + 0.10 * Math.sin(t * 0.9 + n.slot * 0.9);
      n.mat.emissiveIntensity = breath + n.lit * 0.9;
      const s = 1 + n.lit * 0.12;
      n.mesh.scale.setScalar(s);
    });
  }

  return {
    group, neurons, links, inlay, update, retune,
    get key() { return key; },
    get mode() { return mode; },
    meshes: neurons.map(n => n.mesh)
  };
}
