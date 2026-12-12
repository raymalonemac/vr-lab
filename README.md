# VR LAB

A room you can walk into from a headset browser, where the projects from
RAY MALONE // LAB stand around you on their own plinths.

WebXR, three.js, no build step, no runtime downloads.

## Run it

WebXR needs HTTPS or localhost, and ES modules will not load from `file://`,
so serve the folder:

    python3 -m http.server 8777

Then open `http://localhost:8777` — or the machine's address from inside a
Quest browser, once it is on HTTPS.

## Layout

    index.html              the room
    projects.js             what stands in it
    lib/three.module.js     three.js r187, vendored (MIT)
    lib/three.core.js
    lib/three.LICENSE

## Controls

| | VR | Browser | Phone |
|---|---|---|---|
| walk | left stick | W A S D, Shift to hurry | hold anywhere, or the pad |
| look | head | mouse, after clicking the canvas | drag anywhere |
| turn | right stick, 30° snaps | mouse | drag anywhere |
| teleport | hold right trigger, release to go | — | — |
| point at a plinth | right controller | crosshair, or the free cursor | your finger |
| pick it up | right trigger | click | tap it |
| close the card | the card's X | the card's X, or Esc | tap the X |
| look by turning your body | head | — | the gyro button, then turn |
| back to the middle | — | — | the button, bottom right |

### On a phone

The gate offers *Step inside on this phone* instead of the keyboard note, and
the controls appear on the first touch.

One finger does three jobs, and exactly one of them happens per touch:

- it **moved** more than 12 px — a look drag;
- it **stayed down** past 330 ms — a walk;
- **neither** — a press on whatever it landed on.

So a drag across a plinth can never open it by accident, and the press is
handled on `touchend`, which is the gesture a browser wants before it will
open a tab. A finger already walking you may wander without stopping, so you
can steer as you go, and the ring follows it.

Walking is also on the pad, as a second thumb, so you can look and walk at
once.

**Which clock decides.** When the press *started* comes from `e.timeStamp`,
not from `performance.now()` inside the handler: the two differ by however
long the main thread was busy, and that gap was measured at 4.4 seconds
under a software renderer — long enough for a tap of 40 real milliseconds to
be mistaken for a hold. The render loop still decides when to *start*
walking, since nothing is drawn or moved during a stall anyway, but what the
finger meant is settled from the events' own stamps.

### The gyroscope

A phone reports which way it is *pointing* and never where it is — there is
no way for it to know you took a step. So the gyro steers where you face and
a finger is the throttle: turn your body to aim, hold the screen to go. That
pairing is as close as a flat screen gets to the headset, and it is why
holding walks you along the phone's heading rather than along a fixed axis.

Dragging sideways still re-aims you on top of it, for when turning your chair
is not practical; dragging up and down is handed to the phone while it is on.

The maths is the old `DeviceOrientationControls`, which three dropped in
r131: the device's own euler, a quarter turn because the camera looks out of
the *back* of the phone, then the screen's own rotation.

Two things it has to get right and one it cannot control:

- **No jump, either way.** The first reading folds the phone's heading into
  the yaw offset, so switching it on leaves the view where it was; switching
  it off hands the heading and pitch back to the drag.
- **Permission.** iOS needs `DeviceOrientationEvent.requestPermission()`,
  called from inside a real tap, which is where the button runs it. Only an
  explicit `denied` is treated as a refusal — a Chromium answers `prompt`,
  and a phone that answers that may still report fine.
- **Silence.** If nothing arrives within 1.6 s the room turns it back off and
  says so, rather than leaving a dead button lit. Browsers only report motion
  over HTTPS.

three's `fov` is the vertical one, so a phone held upright would otherwise
look down a telescope: 62° tall on a 390-wide screen is barely 30° across.
`fitCamera()` widens it in portrait and stops at 74°, past which the plinths
shrink to specks. Phones report a device pixel ratio of 3; the room draws at
`QUALITY.touchPixelRatio` (1.75), which costs a third of the pixels and looks
the same at arm's length.

## What is in the room

Thirteen plinths in a ring, one per project, turned to face the middle —
which is where you arrive. `projects.js` mirrors the `PROJECTS` list on the
hub page and keeps its field names, so the two are easy to compare. Only the
thirteen with a live web app are here: VELOUR and TIMEBENDER are desktop
plugins, and a plinth that opens nothing would be a plinth that lies.

Each plinth carries an engraved plaque, baked at load with real type, and a
stone in the project's own colour. The stone is a placeholder for the 3D
motif each project already has on its hub card (`vis`).

## Resolution

`QUALITY`, near the top of the script, is the one place that decides how
sharp the room is.

The headset's own default is not its panel. WebXR hands you a *recommended*
framebuffer, and `XRWebGLLayer.getNativeFramebufferScaleFactor()` is the
multiplier from that up to native pixels. It has to be set before
`renderer.xr.setSession()`, because three builds the `XRWebGLLayer` there and
reads the factor when the layer is made.

A Quest 3 has been reported to return `1.0` from that call when its real
factor is nearer `1.35`, so `QUALITY.minScale` puts a floor under it and
`maxScale` keeps a bad report from asking for a vast buffer. `1.35` is about
1.8x the pixels of `1.0`; this scene has the headroom for it.

Foveation is set to `0`, sharp right to the edge of vision, rather than
three's default. Plaques bake at 1024 px across for a 0.40 m panel, which is
about 2560 px per metre, and every baked texture uses the maximum anisotropy
the GPU reports.

To see what a headset actually gave you, open the room over USB with
`chrome://inspect` and read the `[vr-lab] resolution` line, or check
`LAB.resolution` after a session. If frames start dropping, lower
`QUALITY.scale` first and raise `foveation` second.

## Opening a project

A page inside an immersive session cannot render another site. The
`dom-overlay` module is written for AR, and the Quest browser turns it down
for `immersive-vr`. So opening a project has to end the session.

The order matters, and it is the part worth not breaking:

1. the card's **Open app** ends the XR session;
2. `sessionend` fires, the flat page comes back, and a notice appears;
3. the notice's button is an ordinary DOM button. **That** press is the user
   gesture a browser wants before it will open a tab.

A `window.open` fired from inside the XR frame loop is the thing that gets
blocked silently. If a tab is refused even so, the room navigates in place
rather than failing quietly, and the back button brings you straight back.

The right trigger does two jobs without a mode switch: if the ray is on
something, it picks it; if it is not, it teleports. What the trigger went
down on is remembered, so dragging off a button cancels rather than misfires.

## Notes for later

- **Changing the style.** Everything about the look lives in `THEMES`. A new
  style is a new entry plus one line: `const THEME = THEMES.<name>`. Nothing
  outside that object reads a colour or builds a material.
- **French.** All text is in `STR.en` / `STR.fr`; `const LANG` picks one.
  `STR.fr` is already written, so the French room is one line away.
- **Shadows are baked, not computed.** Soft shadow is the whole of this style
  and a standalone headset cannot afford shadow maps for it. The wall panels,
  the floor fall-off and the light around each niche are all drawn into canvas
  textures once at load.
- **Font stacks end in Roboto.** Plaques are drawn with canvas text, and a
  Quest browser is Android: Avenir Next is not there, Roboto is.
- **The extrude bevel grows the shape.** A plinth built from a 0.44 m shape
  measures 0.46 m across, so the plaque's depth is read from the geometry's
  bounding box rather than assumed. It was buried inside the column once.
- **A yaw of 0 faces into the room.** The camera looks down its own -z, so
  `stand()` uses 0, not PI. PI points you at the way out. This was wrong for
  two commits and no screenshot caught it, because every shot set its own
  camera target.
- **VR versions come next.** Until a project has one, its plinth sends the
  visitor out of the room. `vr: true` in `projects.js` is the flag for when
  one does.
