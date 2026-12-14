/* ---------------------------------------------------------------------------
   The white bar under a panel.

   Every menu in the room wears one, because that is the gesture a Quest
   owner already knows: a pill under the window, grab it with the trigger
   and the window comes with your hand; push the left stick forward and it
   goes further away, pull it back and it comes closer.

   One rule makes the whole thing work: a movable panel's GROUP sits at the
   panel's centre and everything inside it is local. Then moving a panel is
   one position and one quaternion, the bar is at a fixed local offset, and
   nothing has to be recomputed from world coordinates.

   The panel keeps FACING you while you move it — yaw is never yours to
   set, because a panel left edge-on is a panel you cannot read and there
   is no handle on an edge to grab it back by.

   Pitch is a different matter. It used to be worked out for you, and that
   is what made these things feel like they were squirming: lift a panel
   and it tipped, lower it and it tipped the other way, and there was
   nothing you could do about it. Now the panel keeps whatever tilt it has
   and the RIGHT stick changes it, up and down, while it is in your hand.

   The corner under the bottom-right of the panel is the size grip: take
   it and move your hand away from the panel to make it bigger, toward it
   to make it smaller. The range is wide on purpose — a tenth of the view
   to most of it — because which panel you want big changes every minute
   and the app has no business deciding.
   --------------------------------------------------------------------------- */

export const MIN_DIST = 0.45;        /* closer than this and you cannot focus */
export const MAX_DIST = 5.0;         /* further and the type is under a degree */
export const PUSH_SPEED = 1.6;       /* metres a second at full stick */
export const TILT_SPEED = 1.1;       /* radians a second at full stick */
export const MAX_TILT = 1.15;        /* about sixty-six degrees either way */
export const MIN_SCALE = 0.06;       /* a postage stamp you park out of the way */
export const MAX_SCALE = 8.00;       /* a cinema screen, if that is what you want */

/* The bar is drawn once, at this width, and stretched per panel: it is a
   flat pill, so stretching it costs nothing and saves a texture each. */
let BAR_TEX = null;
function barTexture(THREE) {
  if (BAR_TEX) return BAR_TEX;
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 64;
  const g = cv.getContext('2d');
  const r = 26;
  const pill = (x, y, w, h, rr2) => {
    g.beginPath();
    g.moveTo(x + rr2, y);
    g.arcTo(x + w, y, x + w, y + h, rr2); g.arcTo(x + w, y + h, x, y + h, rr2);
    g.arcTo(x, y + h, x, y, rr2);         g.arcTo(x, y, x + w, y, rr2);
    g.closePath();
  };
  /* a soft dark edge first, so it reads on a pale sky as well as on black */
  g.fillStyle = 'rgba(0,0,0,.28)';
  pill(4, 10, 504, 48, r); g.fill();
  g.fillStyle = 'rgba(255,255,255,.93)';
  pill(8, 14, 496, 40, r - 4); g.fill();
  BAR_TEX = new THREE.CanvasTexture(cv);
  BAR_TEX.colorSpace = THREE.SRGBColorSpace;
  return BAR_TEX;
}

/* The size grip: the two short strokes of a corner, in the same white
   with the same dark edge under it, so it reads as part of the bar's
   family rather than as a control that wandered in. */
let GRIP_TEX = null;
function gripTexture(THREE) {
  if (GRIP_TEX) return GRIP_TEX;
  const cv = document.createElement('canvas');
  cv.width = 96; cv.height = 96;
  const g = cv.getContext('2d');
  const stroke = (col, w) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(22, 74); g.lineTo(74, 74); g.lineTo(74, 22);
    g.moveTo(44, 74); g.lineTo(74, 44);
    g.stroke();
  };
  stroke('rgba(0,0,0,.30)', 17);
  stroke('rgba(255,255,255,.93)', 10);
  GRIP_TEX = new THREE.CanvasTexture(cv);
  GRIP_TEX.colorSpace = THREE.SRGBColorSpace;
  return GRIP_TEX;
}

/* Attach a bar to a panel group and return the handle that moves it.

   grp     the panel's group. Its position is the panel's centre and
           everything inside it is local to that.
   width   the panel's width in metres; the bar is a third of it.
   below   how far under the panel's centre the bar sits, in metres.      */
export function movable({ THREE, camera, grp, width, below, name = 'panel', sizeable = false }) {
  const w = Math.max(0.16, width * 0.34), h = w * 0.055;

  const bar = new THREE.Mesh(
    new THREE.PlaneGeometry(w, Math.max(0.016, h)),
    new THREE.MeshBasicMaterial({ map: barTexture(THREE), transparent: true, depthWrite: false })
  );
  bar.position.set(0, -below, 0.001);
  bar.renderOrder = 6;
  grp.add(bar);

  /* Twice as tall as it looks and a little wider: a 1.6 cm target at two
     metres is a quarter of a degree, and nobody hits that with a
     controller. The eye gets the thin pill, the ray gets the slab. */
  const pick = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.15, Math.max(0.07, h * 4)),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  pick.position.copy(bar.position);
  pick.userData.grabBar = name;
  grp.add(pick);

  /* The size grip, at the panel's bottom-right corner. Half of it hangs
     off the corner, which is what makes it look like a handle on the
     panel rather than a button printed on it. */
  const half = Math.max(0.05, below - 0.05);
  const gs = Math.max(0.045, width * 0.055);
  const grip = new THREE.Mesh(
    new THREE.PlaneGeometry(gs, gs),
    new THREE.MeshBasicMaterial({ map: gripTexture(THREE), transparent: true, depthWrite: false })
  );
  grip.position.set(width / 2, -half, 0.001);
  grip.renderOrder = 6;
  grip.visible = !!sizeable;

  const gpick = new THREE.Mesh(
    new THREE.PlaneGeometry(gs * 1.9, gs * 1.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  gpick.position.copy(grip.position);
  gpick.userData.grabBar = name + ':size';
  if (sizeable) { grp.add(grip); grp.add(gpick); }

  const _hit = new THREE.Vector3(), _local = new THREE.Vector3();
  const _tgt = new THREE.Vector3(), _eye = new THREE.Vector3(), _q = new THREE.Quaternion();
  const _n = new THREE.Vector3(), _d = new THREE.Vector3();
  let dist = 0, holding = false, sizing = false;
  let tilt = null;                 /* null until the panel is first placed */
  let startD = 1, startS = 1;

  /* Yaw always points the panel at you. Pitch is whatever you last set:
     the first time, the angle it would have had anyway, so nothing jumps
     the first time you pick one up. */
  function faceEye(at) {
    camera.getWorldPosition(_eye);
    const dx = _eye.x - at.x, dz = _eye.z - at.z;
    const flat = Math.hypot(dx, dz) || 1e-4;
    const yaw = Math.atan2(dx, dz);
    if (tilt === null) tilt = Math.atan2(_eye.y - at.y, flat) * 0.85;
    const e = new THREE.Euler(tilt, yaw, 0, 'YXZ');
    return _q.setFromEuler(e);
  }

  /* where the ray meets the panel's own plane */
  function onPlane(ray) {
    _n.set(0, 0, 1).applyQuaternion(grp.quaternion);
    const den = _n.dot(ray.ray.direction);
    if (Math.abs(den) < 1e-5) return null;
    const t = _n.dot(_d.copy(grp.position).sub(ray.ray.origin)) / den;
    if (t <= 0.02) return null;
    return _tgt.copy(ray.ray.direction).multiplyScalar(t).add(ray.ray.origin);
  }

  return {
    bar, pick, grip: sizeable ? gpick : pick,
    get holding() { return holding || sizing; },
    get sizing() { return sizing; },
    get distance() { return dist; },
    get tilt() { return tilt === null ? 0 : tilt; },
    get scale() { return grp.scale.x; },

    /* did this press land on the bar? if so, take it */
    grab(obj, ray) {
      if (obj !== pick || !ray) return false;
      const hits = ray.intersectObject(pick, false);
      if (!hits.length) return false;
      _hit.copy(hits[0].point);
      dist = _hit.distanceTo(ray.ray.origin);
      _local.copy(_hit);
      grp.worldToLocal(_local);                 /* where on the bar you took hold */
      _local.multiplyScalar(grp.scale.x);       /* worldToLocal undid the scale */
      holding = true;
      return true;
    },

    /* did it land on the size grip? */
    size(obj, ray) {
      if (!sizeable || obj !== gpick || !ray) return false;
      const at = onPlane(ray);
      if (!at) return false;
      startD = Math.max(0.05, at.distanceTo(grp.position));
      startS = grp.scale.x;
      sizing = true;
      return true;
    },

    /* the panel follows the ray at the distance you grabbed it from, or
       grows and shrinks under it if you took the corner */
    drag(ray) {
      if (!ray) return;
      if (sizing) {
        const at = onPlane(ray);
        if (!at) return;
        const k = at.distanceTo(grp.position) / startD;
        grp.scale.setScalar(Math.min(MAX_SCALE, Math.max(MIN_SCALE, startS * k)));
        return;
      }
      if (!holding) return;
      _tgt.copy(ray.ray.direction).multiplyScalar(dist).add(ray.ray.origin);
      grp.quaternion.copy(faceEye(_tgt));
      /* put the point you took hold of back under the ray */
      const off = _local.clone().applyQuaternion(grp.quaternion);
      grp.position.copy(_tgt).sub(off);
    },

    /* the left stick, while you are holding it: away and back */
    push(amount, dt, ray) {
      if (!holding || !amount) return;
      dist = Math.min(MAX_DIST, Math.max(MIN_DIST, dist + amount * PUSH_SPEED * dt));
      this.drag(ray);
    },

    /* the right stick, while you are holding it: tip it up and down */
    tiltBy(amount, dt, ray) {
      if (!holding || !amount) return;
      if (tilt === null) tilt = 0;
      tilt = Math.min(MAX_TILT, Math.max(-MAX_TILT, tilt + amount * TILT_SPEED * dt));
      this.drag(ray);
    },

    setScale(v) { grp.scale.setScalar(Math.min(MAX_SCALE, Math.max(MIN_SCALE, v))); },
    setTilt(v) { tilt = Math.min(MAX_TILT, Math.max(-MAX_TILT, v)); },

    release() { holding = false; sizing = false; }
  };
}
