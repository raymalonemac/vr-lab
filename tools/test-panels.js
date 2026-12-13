/* The white bar under every panel, and arriving facing the right way.

   Both spaces, because both wear it now. Headless Chromium has no
   controllers, so the grab is driven through the same grabConsole /
   aim / releaseConsole a trigger goes through, and the left stick is
   driven through the same push().

     node tools/test-panels.js          (expects a server on 8777)
*/
const { chromium } = require('playwright');

const URL = process.env.URL || 'http://127.0.0.1:8777/index.html';
let pass = 0, fail = 0;
const t = (ok, what) => { ok ? pass++ : fail++; console.log((ok ? '  ok   ' : '  FAIL ') + what); };

/* aim at a panel's grab bar, from the eye */
const AIM = `(L, mv) => {
  const THREE = L.THREE;
  const p = mv.pick.getWorldPosition(new THREE.Vector3());
  const eye = L.camera.getWorldPosition(new THREE.Vector3());
  const ray = new THREE.Raycaster();
  ray.set(eye, p.clone().sub(eye).normalize());
  return ray;
}`;

(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

  await pg.goto(URL, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.LAB, null, { timeout: 25000 });
  await pg.click('#btn-desk');
  await pg.waitForTimeout(700);

  for (const [vis, which] of [['roll', ['roll', 'bar']], ['synapse', ['chain']]]) {
    await pg.evaluate(v => window.LAB.enterSpace(v), vis);
    await pg.waitForTimeout(1700);

    const got = await pg.evaluate(({ aimSrc, which }) => {
      const L = window.LAB, s = L.space, THREE = L.THREE;
      const aim = eval(aimSrc);
      const movers = s.surfaces
        ? [s.surfaces.roll && s.surfaces.roll.mv, s.surfaces.bar && s.surfaces.bar.mv].filter(Boolean)
        : null;
      /* SYNAPSE does not expose surfaces, so find its bars off the console list */
      const all = L.interactive.filter(m => m.userData && m.userData.grabBar);
      /* a panel wears two handles now: the white bar that moves it, and
         the corner that resizes it. They are not the same gesture. */
      const bars  = all.filter(m => !/:size$/.test(m.userData.grabBar));
      const grips = all.filter(m =>  /:size$/.test(m.userData.grabBar));
      const out = { names: bars.map(m => m.userData.grabBar),
                    grips: grips.map(m => m.userData.grabBar),
                    moved: [], sized: [], tilted: [] };

      /* the corner: take it, move the hand out from the panel's middle,
         and the panel should grow */
      for (const pick of grips) {
        const grp = pick.parent;
        const name = pick.userData.grabBar;
        const was = grp.scale.x;
        const eye = L.camera.getWorldPosition(new THREE.Vector3());
        const at = pick.getWorldPosition(new THREE.Vector3());
        const r = new THREE.Raycaster();
        r.set(eye, at.clone().sub(eye).normalize());
        const took = s.grabConsole(pick, r);
        const far = grp.position.clone().add(at.clone().sub(grp.position).multiplyScalar(1.7));
        const r2 = new THREE.Raycaster();
        r2.set(eye, far.clone().sub(eye).normalize());
        s.aim(r2);
        const grew = grp.scale.x;
        const near = grp.position.clone().add(at.clone().sub(grp.position).multiplyScalar(0.55));
        const r3 = new THREE.Raycaster();
        r3.set(eye, near.clone().sub(eye).normalize());
        s.aim(r3);
        const shrank = grp.scale.x;
        s.releaseConsole();
        grp.scale.setScalar(was);
        out.sized.push({ name, took, was: +was.toFixed(3),
                         grew: +grew.toFixed(3), shrank: +shrank.toFixed(3) });
      }

      for (const pick of bars) {
        const mvName = pick.userData.grabBar;
        const grp = pick.parent;
        const before = grp.position.clone();
        /* grab it, swing the ray a little, and see the panel follow */
        const r1 = aim(L, { pick });
        const took = s.grabConsole(pick, r1);
        const r2 = aim(L, { pick });
        r2.ray.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.22).normalize();
        s.aim(r2);
        const afterDrag = grp.position.clone();
        /* then push it away with the stick */
        const dBefore = afterDrag.distanceTo(L.camera.getWorldPosition(new THREE.Vector3()));
        for (let i = 0; i < 20; i++) s.push(1, 0.016);
        const dAfter = grp.position.distanceTo(L.camera.getWorldPosition(new THREE.Vector3()));
        const carryingWhileHeld = s.carrying;
        s.releaseConsole();
        /* and once let go it stops following */
        const parked = grp.position.clone();
        const r3 = aim(L, { pick });
        r3.ray.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.4).normalize();
        s.aim(r3);
        out.moved.push({
          name: mvName, took, carryingWhileHeld,
          swung: +afterDrag.distanceTo(before).toFixed(3),
          dBefore: +dBefore.toFixed(2), dAfter: +dAfter.toFixed(2),
          stuck: grp.position.distanceTo(parked) < 1e-6,
          free: !s.carrying
        });

        /* and the left stick's left-right tips it, while it is held */
        const r4 = aim(L, { pick });
        s.grabConsole(pick, r4);
        const t0 = grp.rotation.x;
        if (s.tiltBy) for (let i = 0; i < 18; i++) s.tiltBy(1, 0.016);
        const t1 = grp.rotation.x;
        s.releaseConsole();
        out.tilted.push({ name: mvName, from: +t0.toFixed(3), to: +t1.toFixed(3) });
      }
      return out;
    }, { aimSrc: AIM, which });

    t(got.names.length >= which.length,
      vis + ': every panel wears a white bar — ' + got.names.join(', '));
    for (const m of got.moved) {
      t(m.took, vis + '/' + m.name + ': the bar takes the press');
      t(m.carryingWhileHeld, vis + '/' + m.name + ': and the lab knows it is being carried');
      t(m.swung > 0.05, vis + '/' + m.name + ': the panel follows the ray — ' + m.swung + ' m');
      t(m.dAfter > m.dBefore + 0.2,
        vis + '/' + m.name + ': the stick pushes it away — ' + m.dBefore + ' to ' + m.dAfter + ' m');
      t(m.stuck, vis + '/' + m.name + ': and it stays put once let go');
      t(m.free, vis + '/' + m.name + ': nothing is left in your hand');
    }
    for (const m of got.tilted) {
      t(Math.abs(m.to - m.from) > 0.05,
        vis + '/' + m.name + ': the stick tips it — ' + m.from + ' to ' + m.to + ' rad');
    }
    for (const g of got.sized) {
      t(g.took, vis + '/' + g.name + ': the corner takes the press');
      t(g.grew > g.was + 0.05, vis + '/' + g.name + ': moving out grows it — ' + g.was + ' to ' + g.grew);
      t(g.shrank < g.grew - 0.05, vis + '/' + g.name + ': and moving in shrinks it — ' + g.shrank);
    }
    await pg.evaluate(() => window.LAB.leaveSpace());
    await pg.waitForTimeout(1500);
  }

  /* Arriving facing the space. On a desk the head adds no yaw, so this
     turns the CAMERA itself to stand in for a headset that is looking
     somewhere else when Step inside is pressed. */
  const faced = await pg.evaluate(async () => {
    const L = window.LAB, THREE = L.THREE;
    L.camera.rotation.set(0, 1.1, 0);                 /* head turned 63 degrees */
    L.enterSpace('roll');
    await new Promise(r => setTimeout(r, 1600));
    const d = L.camera.getWorldDirection(new THREE.Vector3());
    const p = L.camera.getWorldPosition(new THREE.Vector3());
    const off = Math.atan2(-d.x, -d.z) * 180 / Math.PI;
    L.camera.rotation.set(0, 0, 0);
    return { off: +off.toFixed(1), x: +p.x.toFixed(2), z: +p.z.toFixed(2) };
  });
  t(Math.abs(faced.off) < 1.5,
    'you arrive facing into the space however you were turned — ' + faced.off + ' degrees off');
  t(Math.abs(faced.x) < 0.02 && Math.abs(faced.z) < 0.02,
    'and standing on its middle, not the rig\'s — ' + faced.x + ', ' + faced.z);

  t(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log('\n' + (fail ? 'FAIL' : 'PASS') + '(' + pass + '/' + (pass + fail) + ')');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
