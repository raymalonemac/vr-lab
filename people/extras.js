// Things children love to wear, made here in three.js and fixed to the avatar's bones: fairy and
// butterfly wings, unicorn horn and ears, cat and bunny ears, tails, tiaras, bows, flower crowns,
// capes, dinosaur spikes, and hair pieces (high ponytail, pigtails, buns, braids). Ours, CC0.
//
//   addExtras(THREE, vrm, ["wings_fairy", "tiara"], { hair: "#3a281d" })   right after loading, in the rest pose

export function addExtras(THREE, vrm, list, { hair = "#3a281d", colors = {} } = {}) {
  if (!list || !list.length) return;
  const H = vrm.humanoid, raw = (n) => H.getRawBoneNode(n);
  vrm.scene.updateMatrixWorld(true);
  const at = (n) => { const b = raw(n); return b ? b.getWorldPosition(new THREE.Vector3()) : null; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const headB = raw("head"), chestB = raw("upperChest") || raw("chest") || raw("spine"), hipsB = raw("hips");
  if (!headB || !chestB || !hipsB) return;
  const hp = at("head"), eyes = [at("leftEye"), at("rightEye")].filter(Boolean);
  const E = eyes.length ? eyes[0].clone().add(eyes[eyes.length - 1]).multiplyScalar(0.5) : hp.clone().add(V(0, 0.07, 0.08));
  E.x = 0;
  const TOP = V(0, E.y + 0.122, E.z - 0.075), BACK = V(0, E.y + 0.035, E.z - 0.185), SIDE = 0.078;
  const cp = chestB.getWorldPosition(V(0, 0, 0)), sh = at("leftShoulder") || cp.clone().add(V(0, 0.12, 0));
  const BK = V(0, sh.y - 0.06, cp.z - 0.115);                    // between the shoulder blades
  const hips = at("hips"), TAIL = V(0, hips.y - 0.02, hips.z - 0.115);
  const knee = at("leftLowerLeg") || V(0, hips.y - 0.45, 0);

  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  const hairM = std("#ffffff", { roughness: 0.55 });
  { const n = parseInt(String(hair).replace("#", ""), 16); hairM.color.setRGB((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, THREE.LinearSRGBColorSpace).multiplyScalar(0.8); }  // the hair textures are tinted the same way
  const gold = std("#f2c94c", { metalness: 0.7, roughness: 0.3 }), silver = std("#dfe6f0", { metalness: 0.8, roughness: 0.25 });
  const groups = {};
  const mesh = (where, geo, mat, pos, rot) => { groups[where] ??= new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.position.copy(pos); if (rot) m.rotation.set(...rot); m.frustumCulled = false; groups[where].add(m); return m; };
  // a soft rope of overlapping balls along a curve: hair tails, braids, animal tails
  const strand = (where, pts, r0, r1, mat, n = 14, bead = 0) => {
    const c = new THREE.CatmullRomCurve3(pts);
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = (r0 + (r1 - r0) * t) * (bead ? 1 + bead * Math.sin(i * Math.PI) ** 2 - (i % 2 ? bead : 0) : 1);
      const m = mesh(where, new THREE.SphereGeometry(r, 12, 9), mat, c.getPoint(t));
      m.scale.y = 1.25;
    }
  };
  const band = (mat, r = 0.006) => mesh("head", new THREE.TorusGeometry(0.083, r, 8, 28, Math.PI), mat, V(0, E.y + 0.045, E.z - 0.075), [0, 0, 0]);
  const cone = (where, r, h, mat, pos, rot) => mesh(where, new THREE.ConeGeometry(r, h, 14), mat, pos, rot);
  const wing = (pts) => { const s = new THREE.Shape(); s.moveTo(0, 0); for (const [cx1, cy1, cx2, cy2, x, y] of pts) s.bezierCurveTo(cx1, cy1, cx2, cy2, x, y); return new THREE.ShapeGeometry(s, 16); };
  const wings = (upper, lower, mat, tilt = 0.5) => {
    for (const sx of [1, -1]) for (const [geo, y] of [[upper, 0.02], [lower, -0.03]]) {
      const m = mesh("chest", geo, mat, V(sx * 0.03, BK.y + y, BK.z - 0.01), [0, sx > 0 ? -tilt : Math.PI + tilt, 0]);
      m.material.side = THREE.DoubleSide;
    }
  };
  const ears = (mat, inner, h = 0.07, r = 0.032, lean = 0.35) => { for (const sx of [1, -1]) {
    cone("head", r, h, mat, V(sx * 0.055, TOP.y + h * 0.3, TOP.z + 0.005), [0, 0, -sx * lean]);
    cone("head", r * 0.55, h * 0.7, inner, V(sx * 0.055, TOP.y + h * 0.26, TOP.z + 0.014), [0, 0, -sx * lean]);
  } };
  const tailCurve = (len, up) => [TAIL, TAIL.clone().add(V(0, -0.04, -0.1)), TAIL.clone().add(V(0.02, -0.02 + up * 0.5, -0.1 - len * 0.5)), TAIL.clone().add(V(0.04, up, -0.12 - len))];
  const cape = (color) => {
    const g = new THREE.PlaneGeometry(0.46, sh.y - knee.y + 0.1, 8, 10), p = g.attributes.position, hgt = sh.y - knee.y + 0.1;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = 0.5 - y / hgt;   // t: 0 at the shoulders, 1 at the hem
      p.setX(i, x * (0.75 + 0.55 * t)); p.setZ(i, -0.02 - 0.16 * t - (x * x) * 1.2 + Math.sin(x * 22) * 0.012 * t); }
    g.computeVertexNormals();
    mesh("chest", g, std(color, { side: THREE.DoubleSide, roughness: 0.75 }), V(0, sh.y - hgt / 2 + 0.03, BK.z + 0.02));
    mesh("chest", new THREE.TorusGeometry(0.075, 0.012, 8, 20), std(color), V(0, sh.y + 0.035, cp.z + 0.01), [Math.PI / 2.3, 0, 0]);
  };
  const tiara = (mat, gem) => { band(mat, 0.007);
    for (const [x, h] of [[0, 0.05], [0.03, 0.036], [-0.03, 0.036], [0.056, 0.024], [-0.056, 0.024]]) {
      const z = E.z - 0.075 + Math.sqrt(Math.max(0, 0.083 * 0.083 - x * x));
      cone("head", 0.011, h, mat, V(x, E.y + 0.05 + h / 2, z)); mesh("head", new THREE.SphereGeometry(0.007, 8, 6), std(gem, { emissive: gem, emissiveIntensity: 0.4 }), V(x, E.y + 0.052 + h, z));
    } };
  const pony = (len, thick = 0.034) => { const root = V(0, TOP.y - 0.012, TOP.z - 0.065);
    mesh("head", new THREE.TorusGeometry(0.022, 0.009, 8, 16), std("#ff5fae"), root, [Math.PI / 3, 0, 0]);
    strand("head", [root, root.clone().add(V(0, 0.05, -0.05)), root.clone().add(V(0, -0.02, -0.115)), root.clone().add(V(0, -len * 0.6, -0.125)), root.clone().add(V(0, -len, -0.09))], thick, thick * 0.45, hairM, Math.round(12 + len * 30)); };
  const tails2 = (y, len, braid) => { for (const sx of [1, -1]) { const root = V(sx * (SIDE + 0.012), y, E.z - 0.09);
    mesh("head", new THREE.SphereGeometry(0.014, 10, 8), std(sx > 0 ? "#ff5fae" : "#ff5fae"), root);
    strand("head", [root, root.clone().add(V(sx * 0.035, -0.02, 0)), root.clone().add(V(sx * 0.045, -len * 0.55, 0.02)), root.clone().add(V(sx * 0.03, -len, 0.045))], braid ? 0.022 : 0.028, braid ? 0.014 : 0.012, hairM, braid ? 16 : 26, braid ? 0.22 : 0); } };

  for (const x of list) switch (x) {
    case "wings_fairy": case "wings_fairy_pink": {
      const m = std(x === "wings_fairy" ? "#c9ffe0" : "#ffd1ef", { transparent: true, opacity: 0.6, emissive: x === "wings_fairy" ? "#7dffb8" : "#ff9ad5", emissiveIntensity: 0.35, roughness: 0.2, depthWrite: false });
      wings(wing([[0.1, 0.25, 0.4, 0.5, 0.48, 0.3], [0.5, 0.1, 0.25, 0.0, 0, 0]]), wing([[0.15, -0.05, 0.35, -0.2, 0.3, -0.34], [0.2, -0.4, 0.05, -0.2, 0, 0]]), m); break; }
    case "wings_butterfly": {
      const m = std("#ff8a3d", { emissive: "#ff5e62", emissiveIntensity: 0.25, roughness: 0.5 });
      wings(wing([[0.05, 0.3, 0.45, 0.5, 0.5, 0.18], [0.5, 0.0, 0.2, -0.02, 0, 0]]), wing([[0.2, 0.0, 0.42, -0.15, 0.34, -0.33], [0.2, -0.42, 0.03, -0.2, 0, 0]]), m, 0.35);
      strand("chest", [BK.clone().add(V(0, 0.12, 0)), BK.clone().add(V(0, -0.12, 0))], 0.016, 0.012, std("#2b1b3d"), 8); break; }
    case "unicorn": {
      band(std("#ffffff"));
      const horn = cone("head", 0.02, 0.13, std("#ffe9a8", { metalness: 0.5, roughness: 0.3, emissive: "#ffd84d", emissiveIntensity: 0.25 }), V(0, TOP.y + 0.055, TOP.z + 0.04), [0.25, 0, 0]);
      for (let i = 0; i < 5; i++) mesh("head", new THREE.TorusGeometry(0.019 - i * 0.0032, 0.003, 6, 14), gold, V(0, horn.position.y - 0.05 + i * 0.022, horn.position.z - 0.012 + i * 0.0055), [Math.PI / 2 + 0.25, 0, 0]);
      ears(std("#ffffff"), std("#ffb6dc"), 0.05, 0.022, 0.3);
      ["#ff6b6b", "#ffb347", "#ffe066", "#7bd389", "#6fb7ff", "#b28dff"].forEach((c, i) => mesh("head", new THREE.SphereGeometry(0.02, 10, 8), std(c), V(0, TOP.y - 0.005 - i * 0.022, TOP.z - 0.05 - i * 0.022)));
      break; }
    case "tail_rainbow": ["#ff6b6b", "#ffe066", "#7bd389", "#6fb7ff", "#b28dff"].forEach((c, i) => strand("hips", tailCurve(0.3, -0.1).map((p) => p.clone().add(V((i - 2) * 0.014, 0, 0))), 0.018, 0.01, std(c), 12)); break;
    case "cat": case "cat_orange": ears(std(x === "cat" ? "#2a2a30" : "#f79a2e"), std("#ffb6c8")); band(std(x === "cat" ? "#2a2a30" : "#f79a2e")); break;
    case "tail_cat": strand("hips", tailCurve(0.3, 0.22), 0.02, 0.016, std("#2a2a30"), 20); break;
    case "tail_tiger": { const c = tailCurve(0.3, 0.2); strand("hips", c, 0.022, 0.017, std("#f79a2e"), 20); strand("hips", c, 0.0235, 0.018, std("#2b1a0c"), 6); break; }
    case "bunny": { band(std("#ffffff")); for (const sx of [1, -1]) {
        const e = mesh("head", new THREE.SphereGeometry(0.028, 12, 10), std("#f4f1ee"), V(sx * 0.04, TOP.y + 0.075, TOP.z), [0, 0, -sx * 0.18]); e.scale.set(1, 3.4, 0.55);
        const i = mesh("head", new THREE.SphereGeometry(0.016, 10, 8), std("#ffb6c8"), V(sx * 0.04, TOP.y + 0.075, TOP.z + 0.013), [0, 0, -sx * 0.18]); i.scale.set(1, 3.6, 0.3); }
      mesh("hips", new THREE.SphereGeometry(0.045, 12, 10), std("#ffffff"), TAIL.clone().add(V(0, 0.02, -0.03))); break; }
    case "dino": { const g = std("#2e7d32"), y = std("#ffd23f");
      for (let i = 0; i < 4; i++) cone("head", 0.022, 0.05, y, V(0, TOP.y + 0.02 - i * i * 0.012, TOP.z - i * 0.045), [-0.35 * i, 0, 0]);
      for (let i = 0; i < 5; i++) cone("chest", 0.026, 0.06, y, V(0, BK.y + 0.1 - i * 0.075, BK.z - 0.035), [-Math.PI / 2 + 0.2, 0, 0]);
      strand("hips", [TAIL, TAIL.clone().add(V(0, -0.08, -0.14)), TAIL.clone().add(V(0, -0.22, -0.3)), TAIL.clone().add(V(0, -0.3, -0.46))], 0.075, 0.012, g, 18); break; }
    case "tiara": tiara(gold, "#ff4f8b"); break;
    case "tiara_silver": tiara(silver, "#6fc3ff"); break;
    case "bow": { const m = std("#ff4f8b"); for (const sx of [1, -1]) { const c = cone("head", 0.045, 0.085, m, V(sx * 0.045, TOP.y + 0.012, TOP.z - 0.01), [0, 0, sx * Math.PI / 2]); c.scale.z = 0.45; }
      mesh("head", new THREE.SphereGeometry(0.018, 10, 8), std("#ff86b0"), V(0, TOP.y + 0.012, TOP.z - 0.01)); break; }
    case "flowers": { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = ["#ff7aa8", "#ffd23f", "#ffffff", "#b28dff"][i % 4];
        const p = V(Math.sin(a) * 0.088, E.y + 0.07 + Math.cos(a) * -0.012, E.z - 0.08 + Math.cos(a) * 0.092);
        mesh("head", new THREE.SphereGeometry(0.017, 10, 8), std(c), p); mesh("head", new THREE.SphereGeometry(0.007, 8, 6), std("#ffb300"), p.clone().add(V(Math.sin(a) * 0.014, 0.004, Math.cos(a) * 0.014))); }
      break; }
    case "cape_blue": cape("#1d5fd6"); break; case "cape_red": cape("#d62828"); break; case "cape_purple": cape("#7b4bc4"); break; case "cape_gold": cape("#e9b949"); break;
    case "hood": { const m = std(colors.top || "#888888", { roughness: 0.85, side: THREE.DoubleSide });
      const h = mesh("chest", new THREE.SphereGeometry(0.115, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), m, V(0, sh.y + 0.0, cp.z - 0.1), [-2.0, 0, 0]); h.scale.set(1.15, 1, 0.75);
      mesh("chest", new THREE.TorusGeometry(0.085, 0.022, 8, 22), m, V(0, sh.y + 0.045, cp.z + 0.0), [Math.PI / 2.15, 0, 0]);
      for (const sx of [1, -1]) mesh("chest", new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), std("#f5f5f5"), V(sx * 0.035, sh.y - 0.06, cp.z + 0.125), [0.12, 0, 0]);
      break; }
    case "cuffs": for (const side of ["left", "right"]) { const f = at(side + "Foot"); if (!f) continue;
      const c = mesh(side + "LowerLeg", new THREE.TorusGeometry(0.052, 0.024, 10, 20), std(colors.bottom || "#888888", { roughness: 0.9 }), V(f.x, f.y + 0.065, f.z - 0.005), [Math.PI / 2, 0, 0]); c.scale.set(1, 1.1, 1.5); }
      break;
    case "pony_high": pony(0.3); break;
    case "pony_high_long": pony(0.62, 0.036); break;
    case "pony_half": pony(0.2, 0.024); break;
    case "pigtails": tails2(E.y - 0.02, 0.24, false); break;
    case "pigtails_high": tails2(E.y + 0.075, 0.3, false); break;
    case "braids": tails2(E.y - 0.03, 0.36, true); break;
    case "buns": for (const sx of [1, -1]) { mesh("head", new THREE.SphereGeometry(0.04, 14, 10), hairM, V(sx * 0.06, TOP.y + 0.012, TOP.z - 0.02)); mesh("head", new THREE.TorusGeometry(0.028, 0.006, 6, 16), std("#ff5fae"), V(sx * 0.055, TOP.y - 0.012, TOP.z - 0.02), [Math.PI / 2, sx * 0.4, 0]); } break;
    case "bun_top": mesh("head", new THREE.SphereGeometry(0.046, 14, 10), hairM, V(0, TOP.y + 0.012, TOP.z - 0.05)); mesh("head", new THREE.TorusGeometry(0.034, 0.006, 6, 18), std("#ffd1e3"), V(0, TOP.y - 0.012, TOP.z - 0.045), [Math.PI / 2.4, 0, 0]); break;
  }
  const boneOf = { head: headB, chest: chestB, hips: hipsB };
  for (const [k, grp] of Object.entries(groups)) { const bone = boneOf[k] || raw(k); if (!bone) continue; vrm.scene.add(grp); grp.updateMatrixWorld(true); bone.attach(grp); }
}
