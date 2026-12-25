/* ---------------------------------------------------------------------------
   OUT OF A RIDE WITHOUT AIMING (Dec 25, 2026). In a headset, on either of the
   roller coasters: both triggers together, two times in a row, and the ride
   is over. It is the trigger as every headset announces it (selectstart), so
   it is the same on all of them, and with bare hands it is a pinch.
   The red button before the rider and Y or B still do it.

     const O = rideOut(K, { on: mesh to hang the reminder on, at: [x, y, z], tilt, w });
     O.start(() => { R.quit = true; })   as the ride begins        O.stop()   as it ends
   --------------------------------------------------------------------------- */
const TWICE = 1400;   /* the second squeeze comes within that many ms of the first */
export function rideOut(K, { on, at, tilt = 0, w = .4 }) {
  const { THREE, tex } = K, down = new Set(); let S = null, quit = null, first = -1e9, armed = true, sign = null;
  const start1 = e => { down.add(e.inputSource); if (down.size < 2 || !armed) return; armed = false; const now = performance.now(); if (now - first < TWICE) { first = -1e9; const f = quit; stop(); if (f) f(); } else first = now; };
  const end1 = e => { down.delete(e.inputSource); if (!down.size) armed = true; }, gone = e => { for (const s of e.removed || []) down.delete(s); if (!down.size) armed = true; };   /* both let go before it counts again */
  /* the reminder, on the dashboard: in a headset only, and not for Ray */
  const show = v => { if (v && !sign) { const h = w * .3, t = tex(640, 192, (g, W, H) => { g.fillStyle = '#fff6f4'; g.fillRect(0, 0, W, H); g.lineWidth = 12; g.strokeStyle = '#e02a2a'; g.strokeRect(6, 6, W - 12, H - 12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b3201c'; g.font = '800 62px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.fillText('Pour sortir :', W / 2, 62, W - 50); g.fillStyle = '#1c1c20'; g.font = '700 46px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.fillText('serre 2 fois les deux gâchettes', W / 2, 132, W - 50); });
      sign = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sign.name = 'ride-out'; sign.position.set(...at); sign.rotation.x = tilt; sign.frustumCulled = false; sign.raycast = () => {}; on.add(sign); } if (sign) sign.visible = v; };
  const stop = () => { if (S) { S.removeEventListener('selectstart', start1); S.removeEventListener('selectend', end1); S.removeEventListener('inputsourceschange', gone); S = null; } quit = null; down.clear(); show(false); };
  return { start(f) { stop(); const x = K.renderer && K.renderer.xr; if (!x || !x.isPresenting || !(S = x.getSession())) return; quit = f; first = -1e9; armed = true; S.addEventListener('selectstart', start1); S.addEventListener('selectend', end1); S.addEventListener('inputsourceschange', gone); show(!(K.isRay && K.isRay())); }, stop };
}
