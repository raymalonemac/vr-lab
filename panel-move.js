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

   The panel keeps facing you while you move it. That is not a flourish: a
   panel you can push out to three metres and leave edge-on is a panel you
   cannot read, and there is no handle on an edge to grab it back by.
   --------------------------------------------------------------------------- */

export const MIN_DIST = 0.45;        /* closer than this and you cannot focus */
export const MAX_DIST = 5.0;         /* further and the type is under a degree */
export const PUSH_SPEED = 1.6;       /* metres a second at full stick */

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

/* Attach a bar to a panel group and return the handle that moves it.

   grp     the panel's group. Its position is the panel's centre and
           everything inside it is local to that.
   width   the panel's width in metres; the bar is a third of it.
   below   how far under the panel's centre the bar sits, in metres.      */
export function movable({ THREE, camera, grp, width, below, name = 'panel' }) {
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

  const _hit = new THREE.Vector3(), _local = new THREE.Vector3();
  const _tgt = new THREE.Vector3(), _eye = new THREE.Vector3(), _q = new THREE.Quaternion();
  let dist = 0, holding = false;

  /* face the eye, upright: yaw only, with just enough pitch to meet a
     panel you have pushed over your head or down by your knees */
  function faceEye(at) {
    camera.getWorldPosition(_eye);
    const dx = _eye.x - at.x, dz = _eye.z - at.z;
    const flat = Math.hypot(dx, dz) || 1e-4;
    const yaw = Math.atan2(dx, dz);
    const pitch = Math.atan2(_eye.y - at.y, flat);
    const e = new THREE.Euler(pitch * 0.85, yaw, 0, 'YXZ');
    return _q.setFromEuler(e);
  }

  return {
    bar, pick,
    get holding() { return holding; },
    get distance() { return dist; },

    /* did this press land on the bar? if so, take it */
    grab(obj, ray) {
      if (obj !== pick || !ray) return false;
      const hits = ray.intersectObject(pick, false);
      if (!hits.length) return false;
      _hit.copy(hits[0].point);
      dist = _hit.distanceTo(ray.ray.origin);
      _local.copy(_hit);
      grp.worldToLocal(_local);                 /* where on the bar you took hold */
      holding = true;
      return true;
    },

    /* the panel follows the ray at the distance you grabbed it from */
    drag(ray) {
      if (!holding || !ray) return;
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

    release() { holding = false; }
  };
}
