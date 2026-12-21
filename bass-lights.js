/* BASSLINER303 — the rig.

   Four coloured beams hung high around you, sweeping over the panels.
   They ride the music: the 303's level opens them up, the kick punches
   them and steps their colour, the hats make them shimmer, and each one
   swings faster when the synth gets brighter.

   Where a beam lands it lights the interface. The panels are printed
   canvases on unlit materials, so real lights would do nothing to them;
   instead each panel's material is taught where the four pools of light
   are (wire), and tints itself under them — a soft colour wash, never
   enough to drown the ink.

   Nothing in here strobes: a kick lifts the beams and lets them fall
   back over a quarter of a second, which is the one-per-beat rhythm and
   never faster. */

const N = 4;

const BEAM_V = `
  varying float vZ;
  varying float vFace;
  void main() {
    vZ = position.z;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vec3 v = normalize(cameraPosition - wp.xyz);
    vFace = abs(dot(n, v));
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const BEAM_F = `
  uniform vec3 uC;
  uniform float uI;
  varying float vZ;
  varying float vFace;
  void main() {
    float a = uI * (1.0 - 0.45 * vZ) * (0.25 + 0.75 * vFace);
    gl_FragColor = vec4(uC * a, a);
  }`;

function neon(h, out) {
  const c = k => 0.5 + 0.5 * Math.cos(6.2831853 * (h + k));
  const f = v => Math.min(1, Math.pow(v, 1.5) * 1.35);
  return out.setRGB(f(c(0)), f(c(0.33)), f(c(0.67)));
}

export function makeRave({ THREE }) {
  const group = new THREE.Group();

  /* the pools of light, shared by every panel's material */
  const shared = {
    uRaveP: { value: Array.from({ length: N }, () => new THREE.Vector3(0, -99, 0)) },
    uRaveC: { value: Array.from({ length: N }, () => new THREE.Color(0, 0, 0)) },
    uRaveI: { value: new Array(N).fill(0) },
  };

  /* a unit cone, apex at the origin, opening along +z to length 1 */
  const geo = new THREE.ConeGeometry(1, 1, 28, 1, true);
  geo.translate(0, -0.5, 0);
  geo.rotateX(-Math.PI / 2);

  const SRC = [
    new THREE.Vector3(-2.6, 3.6,  0.4),
    new THREE.Vector3( 2.6, 3.6,  0.4),
    new THREE.Vector3(-1.4, 3.9, -3.2),
    new THREE.Vector3( 1.4, 3.9, -3.2),
  ];
  const beams = SRC.map((src, i) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color() }, uI: { value: 0 } },
      vertexShader: BEAM_V, fragmentShader: BEAM_F,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(src);
    m.renderOrder = 5;
    m.frustumCulled = false;
    group.add(m);
    return { m, mat, src, tgt: new THREE.Vector3(), ph: i * 1.7, sp: 0.35 + i * 0.09 };
  });

  /* Teach a panel material to tint itself under the pools. Its own
     colour is multiplied up and given a little of the light on top, so
     white paper takes the colour and the ink stays ink. */
  function wire(material) {
    material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, shared);
      sh.vertexShader = 'varying vec3 vRaveW;\n' + sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n  vRaveW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = `varying vec3 vRaveW;
uniform vec3 uRaveP[${N}];
uniform vec3 uRaveC[${N}];
uniform float uRaveI[${N}];
vec3 raveLit(vec3 c) {
  vec3 add = vec3(0.0);
  for (int i = 0; i < ${N}; i++) {
    float d = distance(vRaveW, uRaveP[i]);
    add += uRaveC[i] * uRaveI[i] * (1.0 - smoothstep(0.2, 1.1, d));
  }
  return c * (1.0 + add * 1.4) + add * 0.16;
}
` + sh.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight = raveLit(outgoingLight);\n#include <opaque_fragment>');
    };
    material.needsUpdate = true;
  }

  let t = 0, kickEnv = 0, step = 0, lastLow = 0, bassEnv = 0, hiEnv = 0;
  const col = new THREE.Color(), wtmp = new THREE.Vector3();

  /* lv: Bass.levels(); hue: where the sky's wheel is; playing: bool */
  function update(dt, lv, hue = 0, playing = false, o = {}) {   /* o from the light desk: mono (one colour), level (0..1.5), off */
    const brightness = lv.bright || 0;
    t += dt * (0.6 + 1.6 * brightness + (playing ? 0.4 : 0));
    /* the kick: an edge on the low band, then a fall over ~0.25 s */
    if (lv.low > 0.45 && lv.low - lastLow > 0.12) { kickEnv = 1; step++; }
    lastLow = lv.low;
    kickEnv = Math.max(0, kickEnv - dt * 4);
    bassEnv = Math.max(lv.bass, bassEnv - dt * 2.5);
    hiEnv = Math.max(lv.high, hiEnv - dt * 6);

    beams.forEach((b, i) => {
      const s = b.sp;
      b.tgt.set(
        Math.sin(t * s + b.ph) * 1.6,
        1.30 + Math.sin(t * s * 1.37 + b.ph * 2.1) * 0.55,
        -1.35 + Math.cos(t * s * 0.83 + b.ph) * 0.45
      );
      const len = b.src.distanceTo(b.tgt);
      b.m.lookAt(wtmp.copy(b.tgt).applyMatrix4(group.matrixWorld));
      const spread = 0.16 + 0.10 * bassEnv + 0.04 * hiEnv;
      b.m.scale.set(spread * len, spread * len, len);

      const I = 0.14 + 0.36 * bassEnv + 0.45 * kickEnv + 0.12 * hiEnv * (i % 2);
      neon(o.mono ? hue : hue + i * 0.25 + step * 0.125, col);
      b.mat.uniforms.uC.value.copy(col);
      b.mat.uniforms.uI.value = o.off ? 0 : Math.min(1, I * 1.5 * (o.level ?? 1));

      shared.uRaveP.value[i].copy(b.tgt).applyMatrix4(group.matrixWorld);
      shared.uRaveC.value[i].copy(col);
      shared.uRaveI.value[i] = o.off ? 0 : Math.min(0.9, I * 1.15 * (o.level ?? 1));
    });
  }

  return { group, wire, update, shared, get kick() { return kickEnv; }, get bass() { return bassEnv; } };
}
