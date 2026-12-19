import { block } from '../soft.js';
// The EVA spacesuit's hard parts, made here in three.js and fixed to the avatar's bones: the helmet
// with its clear visor, lights and neck ring; the life-support backpack; the chest control module
// with its display and hoses; the cuff checklist on the left wrist. The soft suit, boots and gloves
// are textures (pipeline/paint_eva.py). Generic: no agency names, logos or flags. Ours, CC0.
//
//   addEva(THREE, vrm, { helmet, pack })   right after loading, while the avatar is in its rest pose

let ENV = null;
/** A small studio sky to reflect in the visor and the metal (when the scene has none of its own). */
function envMap(THREE) {
  if (ENV) return ENV;
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#5d7ea8"); sky.addColorStop(0.32, "#8fb3d6"); sky.addColorStop(0.47, "#cfe3f2");
  sky.addColorStop(0.5, "#f4f2ea"); sky.addColorStop(0.53, "#6c6a66"); sky.addColorStop(1, "#1a1a1c");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  // soft-box lights and a bright window: they make the gold read as a curved mirror
  g.fillStyle = "rgba(255,255,255,0.95)";
  for (const [x, y, w, h] of [[120, 90, 90, 60], [430, 70, 160, 40], [760, 110, 70, 90], [600, 190, 220, 40]]) g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(255,250,235,0.6)"; g.fillRect(0, 238, 1024, 10);
  ENV = new THREE.CanvasTexture(c);
  ENV.mapping = THREE.EquirectangularReflectionMapping;
  ENV.colorSpace = THREE.SRGBColorSpace;
  return ENV;
}

/** Ortho-fabric: woven white cloth with a faint grain, for the backpack cover. */
let FABRIC = null;
function fabric(THREE) {
  if (FABRIC) return FABRIC;
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#e7e5df"; g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const w = (Math.sin(x * 1.9) * Math.sin(y * 1.9)) * 7 + (Math.random() - 0.5) * 9;
    const i = (y * 512 + x) * 4; d[i] += w; d[i + 1] += w; d[i + 2] += w;
  }
  g.putImageData(img, 0, 0);
  // seams with double stitching
  g.strokeStyle = "rgba(80,80,80,0.35)"; g.lineWidth = 3;
  for (const v of [40, 472]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke(); }
  g.setLineDash([6, 5]); g.lineWidth = 1.5; g.strokeStyle = "rgba(60,60,60,0.45)";
  for (const v of [30, 50, 462, 482]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke(); }
  g.setLineDash([]);
  // grime toward the bottom
  const grime = g.createLinearGradient(0, 300, 0, 512);
  grime.addColorStop(0, "rgba(90,80,60,0)"); grime.addColorStop(1, "rgba(90,80,60,0.18)");
  g.fillStyle = grime; g.fillRect(0, 0, 512, 512);
  FABRIC = new THREE.CanvasTexture(c); FABRIC.colorSpace = THREE.SRGBColorSpace;
  FABRIC.wrapS = FABRIC.wrapT = THREE.RepeatWrapping;
  return FABRIC;
}

function displayTex(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 96;
  const g = c.getContext("2d");
  g.fillStyle = "#0b1410"; g.fillRect(0, 0, 256, 96);
  g.fillStyle = "#7dffa8"; g.font = "bold 44px ui-monospace, Menlo, monospace"; g.textBaseline = "middle";
  g.shadowColor = "#3dff80"; g.shadowBlur = 8;
  g.fillText("4.3 PSI", 18, 40);
  g.font = "18px ui-monospace, Menlo, monospace"; g.fillText("O2 98%  CO2 0.1", 18, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function roundedBox(THREE, w, h, d, r) {
  const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, y - r); s.lineTo(x + W, y - r); s.quadraticCurveTo(x + W + r, y - r, x + W + r, y);
  s.lineTo(x + W + r, y + H); s.quadraticCurveTo(x + W + r, y + H + r, x + W, y + H + r);
  s.lineTo(x, y + H + r); s.quadraticCurveTo(x - r, y + H + r, x - r, y + H);
  s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y - r, x, y - r);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 4, curveSegments: 6 });
  geo.translate(0, 0, -(d - 2 * r) / 2);
  // box-ish UVs from x,y so the fabric does not stretch
  geo.computeVertexNormals();
  const p = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {   // project each face from the side it faces, so the cloth never smears
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (az >= ax && az >= ay) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    else if (ax >= ay) uv.setXY(i, p.getZ(i) / w + 0.5, p.getY(i) / h + 0.5);
    else uv.setXY(i, p.getX(i) / w + 0.5, p.getZ(i) / h + 0.5);
  }
  return geo;
}

/** Points of all the avatar's meshes in its rest pose (world, meters). */
function restPoints(vrm) {
  const pts = [];
  vrm.scene.updateMatrixWorld(true);
  vrm.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry.attributes.position) return;
    const a = o.geometry.attributes.position;
    for (let i = 0; i < a.count; i += 3) pts.push(a.getX(i), a.getY(i), a.getZ(i));
  });
  return pts;
}

/** Fix `mesh`, placed in world coordinates at rest, onto `bone` so it follows it. */
function fix(THREE, bone, mesh) {
  bone.updateMatrixWorld(true);
  const inv = bone.matrixWorld.clone().invert();
  mesh.updateMatrix();
  mesh.matrix.premultiply(inv);
  mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
  mesh.traverse((o) => { o.frustumCulled = false; });
  bone.add(mesh);
}

export function addEva(THREE, vrm, { helmet = false, pack = false } = {}) {
  const H = vrm.humanoid, raw = (n) => H.getRawBoneNode(n);
  const at = (n) => { const b = raw(n); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
  vrm.scene.updateMatrixWorld(true);
  const pts = restPoints(vrm);
  const span = (y0, y1, xMax) => {  // front and back of the body between two heights
    let zmin = Infinity, zmax = -Infinity, ymax = -Infinity;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], z = pts[i + 2];
      if (y < y0 || y > y1 || Math.abs(x) > xMax) continue;
      zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); ymax = Math.max(ymax, y);
    }
    return { zmin, zmax, ymax };
  };
  const env = envMap(THREE);
  const metal = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, metalness: 0.9, roughness: 0.32, envMap: env, envMapIntensity: 0.9 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf1f0ec, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, envMap: env, envMapIntensity: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6, metalness: 0.2, envMap: env, envMapIntensity: 0.3 });
  const parts = [];

  if (helmet && raw("head")) {
    const head = at("head"), neck = at("neck") ?? head;
    const eyes = [at("leftEye"), at("rightEye")].filter(Boolean);
    const eye = eyes.length ? eyes.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / eyes.length) : head.clone().add(new THREE.Vector3(0, 0.07, 0.08));
    const top = span(eye.y, eye.y + 0.4, 0.13).ymax;
    const r = Math.max(0.155, Math.min(0.22, (top - eye.y) + 0.075));
    const c = new THREE.Vector3(0, eye.y + 0.012, eye.z - 0.045);
    const g = new THREE.Group(); g.position.copy(c);
    // pressure bubble inside (dark, so nothing shows through the joins) and the hard shell outside
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.985, 48, 32), new THREE.MeshStandardMaterial({ color: 0x6d7077, roughness: 0.95, side: THREE.BackSide })));
    const P0 = Math.PI / 2 - 1.12, PL = 2.24, T0 = 0.86, T1 = 2.08;   // the visor opening (front is +z)
    const sph = (rr, p0, pl, t0, tl, m) => g.add(new THREE.Mesh(new THREE.SphereGeometry(rr, 64, 24, p0, pl, t0, tl), m));
    sph(r, 0, Math.PI * 2, 0, T0, white);                     // crown
    sph(r, P0 + PL, Math.PI * 2 - PL, T0, T1 - T0, white);    // sides and back
    sph(r, 0, Math.PI * 2, T1, 2.42 - T1, white);             // chin
    // the visor is clear glass, a little proud of the shell: the face shows, with only a faint warm reflection over it
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xfff1d6, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
      envMap: env, envMapIntensity: 0.7, transparent: true, opacity: 0.1, depthWrite: false });
    sph(r * 1.035, P0 - 0.04, PL + 0.08, T0 - 0.05, T1 - T0 + 0.1, glass); g.children[g.children.length - 1].renderOrder = 4;
    const rim = (t) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04 * Math.sin(t), 0.006, 8, 64, PL + 0.1), metal);
      m.rotation.x = Math.PI / 2; m.rotation.z = -(Math.PI / 2 + PL / 2 + 0.05) + Math.PI; m.position.y = r * 1.04 * Math.cos(t); g.add(m); };
    rim(T0 - 0.05); rim(T1 + 0.05);
    // visor hinges, the helmet lights with their lamps, a camera on top
    for (const sx of [-1, 1]) {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 24), metal);
      hinge.rotation.z = Math.PI / 2; hinge.position.set(sx * r * 1.03, r * 0.12, r * 0.05); g.add(hinge);
      const lamp = new THREE.Group();
      const body = new THREE.Mesh(roundedBox(THREE, 0.055, 0.06, 0.12, 0.012), white); lamp.add(body);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.02, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d0, emissiveIntensity: 0.6, roughness: 0.1 }));
      lens.position.z = 0.061; lamp.add(lens);
      const arm = new THREE.Mesh(block(THREE, 0.02, 0.05, 0.03), metal); arm.position.set(-sx * 0.025, -0.03, -0.02); lamp.add(arm);
      lamp.scale.setScalar(0.8); lamp.position.set(sx * r * 0.97, r * 0.45, r * 0.1); g.add(lamp);
    }
    const cam = new THREE.Mesh(roundedBox(THREE, 0.05, 0.035, 0.08, 0.01), dark); cam.position.set(r * 0.35, r * 0.93, r * 0.1); g.add(cam);
    // the neck ring the helmet locks onto
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.7, 0.022, 16, 64), metal);
    ring.rotation.x = Math.PI / 2; ring.position.y = Math.min(-r * 0.78, neck.y - c.y); g.add(ring);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 0.7, 0.008, 8, 64), new THREE.MeshStandardMaterial({ color: 0x2b55a8, metalness: 0.7, roughness: 0.3, envMap: env }));
    lip.rotation.x = Math.PI / 2; lip.position.y = ring.position.y + 0.024; g.add(lip);
    g.name = "eva-helmet";
    fix(THREE, raw("head"), g); parts.push(g);
  }

  if (pack && raw("chest")) {
    const chest = at("upperChest") ?? at("chest"), neck = at("neck") ?? chest;
    const s = span(neck.y - 0.35, neck.y - 0.1, 0.12);
    const body = (neck.y - (at("hips") ?? chest).y);
    const k = Math.max(0.6, Math.min(1.2, body / 0.52));   // children get a smaller pack
    // life-support backpack, fabric cover over a hard frame, with a top bar and a lower module
    const W = 0.46 * k, Hh = 0.56 * k, D = 0.19 * k;
    const bag = new THREE.MeshPhysicalMaterial({ map: fabric(THREE), roughness: 0.88, sheen: 0.4, sheenRoughness: 0.8, sheenColor: 0xffffff, envMap: env, envMapIntensity: 0.25 });
    const pk = new THREE.Group();
    const main = new THREE.Mesh(roundedBox(THREE, W, Hh, D, 0.05 * k), bag); pk.add(main);
    const low = new THREE.Mesh(roundedBox(THREE, W * 0.9, 0.12 * k, D * 0.8, 0.03 * k), bag); low.position.set(0, -Hh / 2 - 0.05 * k, D * 0.08); pk.add(low);
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.11 * k, 0.012 * k, 10, 32, Math.PI), metal); bar.position.set(0, Hh / 2 - 0.02 * k, -D * 0.1); pk.add(bar);
    for (const sx of [-1, 1]) {  // side handles and valves
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * k, 0.022 * k, 0.05 * k, 20), metal);
      v.rotation.z = Math.PI / 2; v.position.set(sx * (W / 2 + 0.02 * k), -Hh * 0.2, 0); pk.add(v);
      const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * k, 0.03 * k, 0.02 * k, 20), new THREE.MeshStandardMaterial({ color: sx < 0 ? 0xb8302a : 0x2b55a8, roughness: 0.4 }));
      kn.rotation.z = Math.PI / 2; kn.position.set(sx * (W / 2 + 0.05 * k), -Hh * 0.2, 0); pk.add(kn);
    }
    pk.position.set(0, neck.y - 0.03 * k - Hh / 2, s.zmin - D / 2 - 0.005);
    pk.name = "eva-pack";
    fix(THREE, raw("upperChest") ?? raw("chest"), pk); parts.push(pk);

    // display and control module on the chest, its knobs and display, and the two hoses
    const dcm = new THREE.Group();
    const dw = 0.27 * k, dh = 0.13 * k, dd = 0.1 * k;
    dcm.add(new THREE.Mesh(roundedBox(THREE, dw, dh, dd, 0.018 * k), white));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(dw * 0.42, dh * 0.38), new THREE.MeshBasicMaterial({ map: displayTex(THREE), toneMapped: false }));
    scr.position.set(-dw * 0.18, -dh * 0.05, dd / 2 + 0.002); scr.rotation.x = -0.35; dcm.add(scr);
    const knobMat = [metal, dark, new THREE.MeshStandardMaterial({ color: 0xb8302a, roughness: 0.45 }), dark];
    [-0.36, -0.12, 0.12, 0.36].forEach((u, i) => {
      const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.016 * k, 0.018 * k, 0.025 * k, 20), knobMat[i]);
      kn.position.set(u * dw, dh / 2 + 0.012 * k, dd * 0.1); dcm.add(kn);
    });
    const big = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * k, 0.026 * k, 0.03 * k, 24), dark);
    big.rotation.x = Math.PI / 2; big.position.set(dw * 0.27, 0, dd / 2 + 0.012 * k); dcm.add(big);
    const dy = neck.y - 0.24 * k, front = span(dy - 0.06, dy + 0.06, 0.12).zmax;
    dcm.position.set(0, dy, front + dd / 2 - 0.012);
    const hoseMat = new THREE.MeshStandardMaterial({ color: 0xdedcd6, roughness: 0.7 });
    for (const sx of [-1, 1]) {
      const a = new THREE.Vector3(sx * dw / 2, 0, 0);
      const b = new THREE.Vector3(sx * (dw / 2 + 0.07 * k), -0.06 * k, -0.08 * k);
      const cc = new THREE.Vector3(sx * 0.2 * k, -0.04 * k, -(front - pk.position.z) * 0.55);
      const d = new THREE.Vector3(sx * 0.17 * k, 0.02 * k, -(front - pk.position.z) + D * 0.3);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, cc, d]), 24, 0.013 * k, 10), hoseMat);
      dcm.add(tube);
    }
    dcm.name = "eva-dcm";
    fix(THREE, raw("upperChest") ?? raw("chest"), dcm); parts.push(dcm);

    // the cuff checklist on the left wrist (a little ring-bound booklet)
    const la = at("leftLowerArm"), lh = at("leftHand");
    if (la && lh) {
      const book = new THREE.Group();
      const pages = document.createElement("canvas"); pages.width = 128; pages.height = 96;
      const pg = pages.getContext("2d"); pg.fillStyle = "#f3f1e8"; pg.fillRect(0, 0, 128, 96);
      pg.fillStyle = "#555"; for (let i = 0; i < 8; i++) pg.fillRect(10, 12 + i * 10, 60 + (i * 37 % 45), 3);
      const pt = new THREE.CanvasTexture(pages); pt.colorSpace = THREE.SRGBColorSpace;
      const b = new THREE.Mesh(block(THREE, 0.1 * k, 0.018, 0.075 * k), [white, white, new THREE.MeshStandardMaterial({ map: pt, roughness: 0.9 }), white, white, white]);
      book.add(b);
      book.position.copy(la.clone().lerp(lh, 0.62)).add(new THREE.Vector3(0, 0.05 * k, 0));
      fix(THREE, raw("leftLowerArm"), book); parts.push(book);
    }
  }
  return parts;
}
