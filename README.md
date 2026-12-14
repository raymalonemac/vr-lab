# VR LAB

A room you can walk into from a headset browser, where the projects from
RAY MALONE // LAB play on LED screens around a dark broadcast set: a mirror
floor, a lighting grid with beams in the haze, and an anchor desk in front of
a city skyline.

The look is a style (styles.js, drawn by styled-theme.js and studio.js). The
house style is the Control Room set; `?style=<id>` tries another, and
`?style=house` brings back the original light room.

WebXR, three.js, no build step, no runtime downloads.

## Run it

WebXR needs HTTPS or localhost, and ES modules will not load from `file://`,
so serve the folder:

    python3 -m http.server 8777

Then open `http://localhost:8777` — or the machine's address from inside a
Quest browser, once it is on HTTPS.

The suites in `tools/` expect that same port, and run against a real
headless browser:

    node tools/test-room.js        # the room, a mouse and a keyboard
    node tools/test-hold-to-go.js  # hold to walk, on a phone
    node tools/test-phone.js       # the touch controls
    node tools/test-gyro.js        # look by tilting
    node tools/test-synapse.js     # stepping inside, and the chords
    node tools/test-bends.js       # the twelve bends, and key modulation
    node tools/test-arp.js         # the arp, the beat, the chain and its chambers
    node tools/test-weave.js       # the loop, height, spread, the pad, the store
    node tools/test-voices.js      # how much audio is running at once

## Layout

    index.html              the room
    projects.js             what stands in it
    shots/*.jpg             a screenshot of each live app, for the signs
    synapse-engine.js       the chord engine, lifted from chords
    synapse-transport.js    its arp, drums and progression, from the same place
    synapse-vr.js           SYNAPSE as a place: the expanse, its neurons,
                            the chain and its chambers
    synapse-ui.js           the app's CSS, transcribed for a canvas
    synapse-glyphs.js       the app's icon markup, verbatim
    tools/capture.js        re-captures the screenshots from the live sites
    tools/shrink.py         resizes them and writes the JPEGs
    tools/test-*.js         the suites: the room, the phone, the gyroscope,
                            SYNAPSE, its bends, its arp and drums, its weave,
                            and how many oscillators it runs at once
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
| pick it up | right trigger | click | tap it, plinth or sign |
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

**The mouse echo.** A finger does not only fire touch events: a moment
after it lifts, the browser replays the gesture as `mousemove`, `mousedown`,
`mouseup` and `click`, so pages written before touch still work. This page
handles touch itself, so that echo arrives behind the touch handler's back —
measured: a 2.8 second hold both walked you forward *and* opened a plinth,
because the echoed `mousemove` had moved the ray onto a sign at eye height.
The mouse listeners now ignore any event the browser marks as coming from a
finger (`sourceCapabilities.firesTouchEvents`, `pointerType`), with a 700 ms
window after the last touch as a backstop. A real mouse is untouched.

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
sign standing on two legs above it — a rounded board with a rail along the
top in the project's own colour, which lights up when you look at it. The
board shows a real screenshot of the app, framed, with the project's name
under it and its tag on the right. It reads from both sides: the back face
reuses the same texture mirrored, which costs no extra upload, so a sign is
legible from across the ring and from behind.

The board itself is what you press, as well as the plinth, so a sign at eye
height can be opened without looking down.

### The screenshots

`shots/*.jpg` — thirteen real captures of the live apps, 960x600, JPEG
quality 80, 782 KB for the set. Each project names its own in `projects.js`
(`shot`), and the signs paint twice: once at load with the frame empty, then
again per sign as its image arrives, so a slow image never holds up the room.

`tools/capture.js` makes them reproducible: it drives each live URL in a real
browser and saves the frame. Several apps open on a front door rather than
the app, so the tool keeps a `GATES` table of the buttons to press first —
*Enter* for SYNAPSE, two in sequence for TERRA — and presses them with real
mouse clicks, because at least one of those cards ignores an untrusted
`element.click()`. A `SETTLE` table gives the slower ones longer to draw.
`tools/shrink.py` does the resize and the JPEG pass. Re-run both when an app
changes its look.

## SYNAPSE, in the room

SYNAPSE is not a page the room sends you to. Its card has a fourth button,
**Step inside**, and pressing it teleports you: the lab goes out, and you
are in a black expanse with the seven neurons floating in front of you,
the chain of organelles below them and stars behind. A small red bead
with a cross in it, out to the lower right where nothing else goes,
brings you out again on the spot you left from — the app's own one red
thing rather than a neumorphic plate with a word on it, which was the
lab's furniture standing in SYNAPSE's room. It is deliberately small:
leaving should take a look, not a stray click. The plane it is drawn on
is nearly four times its width, so a laser still has something to land
on. `projects.js` marks SYNAPSE with `vr: true`, which is what puts the
button on the card; every other project still opens on the web, and the
flat SYNAPSE is still one button along.

`synapse-vr.js` is the place itself. It asks `synapse-engine.js` what each
neuron is — `Harmony.chord(key, mode, degree)` — and takes its colour from
the same hue wheel the 2D app uses, so a chord looks the same in both, and
it asks `synapse-transport.js` to run the pulse and the beat. The room
never learns any harmony or any rhythm: it calls `mount()` and gets a
group, the `console` surfaces to put in its interactive list, and an
`update()` to call with the ray it already has.

**The layout is the 2D app's own**, and deliberately so: seven neurons on
a wide, shallow ellipse — `(W * .3) / S` across and `(H * .28) / S` high,
the app's own numbers — with a small wobble in z, in the order
`[0,4,1,5,2,6,3]` so each neighbour is a fifth away and the colours flow
round the ring, and the tonic at the top where the app puts it. Standing
in the middle of that ring was the obvious first try in three dimensions
and it was wrong — you can see one neuron at a time, and the threads
between the others sweep past your face. So it floats in front of you
instead, far enough off to stand back from and see all seven at once.

**The app's axes are a canvas's**: y runs down the screen and z runs away
from you. Three.js has y up and z coming towards you, so a point of the
app's is read here as `(x, -y, -z)`, once, in `seatOf` and in the dendrite
builder. Everything downstream quotes the app's own signs unchanged.

### Everything is the app's drawing

The 2D app is already a 3D scene: it holds its neurons in x, y and z and
projects them to a canvas by hand. So none of what you see in here was
re-imagined — each shape was read off its source and rebuilt, and each
size is the app's pixel number divided by `S`, the pixels-per-unit its
own stage works in (`min(W,H) * .36`). Keeping `S` explicit is what lets
the code quote a 15px core, a 70px halo and a 40px clock without
translating anything by hand.

`S` is also **the one number that sizes the instrument**, because
everything in here is derived from it — ring, cores, dendrites, halos,
bend clock. 324 is life size on a laptop and it was far too small in a
headset: the constellation sat in the middle of the sky like a trinket.
It is 150, which makes the ring nearly six metres across, and the ring is
pushed back to 5.2 metres to match, so you stand off from it and it fills
the view.

A neuron is not a ball. It is:

* a **core** of 15px — about two centimetres here — lit by one dim lamp,
  brightening and growing to 22px as it is played;
* **eight dendrites**, grown by the app's own `grow()`: a filament that
  wanders, with a one-in-four chance at each interior step of throwing a
  shorter branch of its own, two deep. The randomness is the point: no two
  neurons are alike, and they are regrown on every visit. They drift, on
  the app's `sin(t*.9 + ph + j*.55) * .0045 * j`, like weed in water;
* a **glow at every tip**, and the app's double stroke — 3.4px wide and
  nearly invisible, then 0.9px and bright. A line in WebGL is one pixel
  whatever you ask it for, so the wide pass is a string of soft dots along
  the same vertices: the same geometry, no extra work per frame;
* **three tilted orbits** with an electron running round each. This is
  what gives a neuron volume rather than roundness;
* a **halo** that grows from 70px to 180px with how hard it is being
  played, a **breathing ring**, and the **twelve beads** at `R0` that say
  where the bends are — all of them on a little billboard that turns to
  face you, because in the app they are drawn flat on the glass. The
  tonic gets a second ring: in the app, home is marked.

The **threads** between neighbours are curved, not straight: a quadratic
through the app's own control point, a third of the way along and lifted
towards you, which is what keeps the constellation from reading as a flat
wire diagram. All eleven are one geometry, their brightness in the vertex
colours.

**It is never still.** The app's activity model runs here unchanged: a
slow breath whose character follows the chord — bright ones breathe
evenly, minor ones dimmer, the diminished one flickers — plus whatever it
was last hit by, plus a strong glow while it is held. A neuron you are
holding fires a **spark** down a thread to a neighbour every 0.38s, and an
idle one crosses the ring every half second or so. **Dust** rides the ring
in a thin accretion disc, 420 motes on their own orbits at their own
speeds with 120 more drifting loose.

**Lighting and sky.** Nothing lights an expanse, and a sphere lit only by
its own emissive colour is a flat disc, so one dim lamp sits beside the
viewer. The stars are two `Points` clouds on shells rather than in a box —
4200 faint and 180 bright and twinkling — each one a round sprite drawn
once and shared, and each a couple of pixels across, because big soft
blobs are what makes a starfield look cheap.

The **nebula** is the app's five coloured clouds, but not its canvas. A
canvas will not do here: it has to cover the whole sky, and a texture big
enough to look sharp on a headset at arm's reach from your eye would be
tens of megabytes and still soften when you turn your head. So the clouds
are worked out per pixel instead — the same five positions, colours and
weights, as a few lines of arithmetic with no resolution at all, with a
little hashed grain on top because a gradient that wide bands into visible
steps on an 8-bit display. It is authored in the app's sRGB numbers and
decoded once before output; without that step the renderer's own encoding
turns a near-black sky into a washed grey-blue. It sits 52 metres out,
inside the room's 60-metre far plane, and rides with you, so it never
clips at the corners and never parallaxes into a painted wall.

All of that is **79 draw calls** standing in the expanse with the chain
up, and 80 with a chamber open over the constellation — against the lab's
own 110. Two canvases is why opening a chamber costs one call and not
fifty.

**Pressing one.** Two centimetres of core is nothing to point at in a
headset, so what you actually press is an invisible ball a hand's width
across: `material.visible = false` keeps it out of the render and still
lets the raycaster find it.

**Playing it.** Point at a neuron and it lights; press it and it sounds,
through the real engine rather than an imitation of it — `Harmony.voice`
for the notes, `Synth.note` for each one, the bass at 0.30 under the three
above it at 0.72, which are the 2D app's own numbers and not invented
here. The room opens in G major, as the app does.

Hold a neuron and it sounds; let go and it stops — the app's own gesture,
not a latch. The mouse is taken at `mousedown`, the finger at `touchstart`,
the controller at the trigger, and each falls back to what it did before
when the press did not land on a neuron.

### The twelve bends

Hold a neuron and its clock opens: twelve slices around it, each a
different bend of the chord, and sliding out onto one bends it. The
numbers are the app's, not invented here — the heart is `R0`, the app's
`clamp(min(W,H) * .07, 26, 40)`, which is the size of its halo rather
than of its core, the ring runs from `0.85 R0` to `3 R0`, the slice you are on
pops out to `3.25 R0`, each slice is 30 degrees less a small gap at either
side, the first is centred on twelve o'clock and the rest run clockwise,
which is also the order of the keys `1`-`9`, `0`, `-`, `=` in the web app.
Inside `R0` there is no bend: that is the plain chord, and sliding back in
drops it.

The clock faces you, because in the app it is painted flat on the glass in
front of the neuron, and it is drawn additively, because the app paints it
with `'lighter'` on — without that the faint slices grey out what is
behind them instead of glowing.

Drifting between bends does not restart the chord. It stops the notes the
new one does not want, starts the ones it does, and leaves the rest
sounding, which is the app's `retune()` note for note. With a pulse
running there are no sustained notes to re-tune, so it changes what the
scheduler reads on its next step instead.

**One ray steers it.** `updateHover` already builds the right ray for
whichever input is live — camera through the cursor, camera through the
finger, or straight out of the controller — so the clock is aimed with
that same ray in all three cases. It is met with the plane the clock lies
in and the hit read in the clock's own x and y, which is the app's `atan2`
with y up instead of down.

Web Audio will not start outside a user gesture, so the context is armed
by the press on **Step inside** itself — not in the fade's callback, which
runs a third of a second later when that call stack is long gone.

**The fade** is a black sphere on the camera, not a page element: a page
element is not in the headset's view. It runs on a clock rather than an
ease, because an ease that converges by a fraction per frame takes as many
frames however slow they are — at five frames a second that turned a third
of a second into four. It is given the real frame time, not the clamped one
the movement uses.

### Key modulation

The app has one more bend, and it is not on the clock. `state.keyMod` is
a blend held over *everything*: on a keyboard you hold a number key with
one hand and play with the other, and every chord that sounds — your
hand's and the loop's alike — comes out in that blend. The app's whole
implementation is one expression, `blend(chord, keyMod ?? bead)`: the
global blend replaces the per-chord bead while it is on.

There is no number row in a headset, so **it latches**. The twelve
blends are a ring of beads inside the key ring, coloured the way the
bend clock colours its slices — the pitch each blend brings in, taken
from the tonic's chord. Touch one and the room is in it; touch the lit
one again and the room is out of it, which is the only way back when
there is no key to let go of.

Three consequences are the app's and are kept exactly:

* It **wins over the clock**. While it is latched, moving the bend clock
  changes nothing, because `keyMod ?? bead` never reaches `bead`. So the
  clock shows the slice you are *hearing* rather than the one you are
  pointing at — otherwise the room would be lying about what it is
  doing.
* It reaches **the loop as well as the hand**, because the loop's chords
  go through the same expression.
* It is **not written down**. A chord woven while a modulation is
  latched keeps its own bead, as the app's `prog.steps.push` does. The
  modulation is a thing you are doing, not a thing the loop is.

The chain's key organelle wears a thin ring in the blend's own colour
while one is on, so you can see from outside the chamber that the room
is not in its plain key.

### The arp and the drums

`synapse-transport.js` is the other half of the instrument: the app's own
rhythm engine, lifted from its APP section rather than re-derived. The
fourteen pulse shapes, the six rates, the swing rule, the 25-millisecond
scheduler, and the sixteen-step beat grid locked to the same origin — all
of it is the app's, including the numbers you would otherwise be tempted
to round.

Three things differ. The app also schedules against its
progression string; there is no string in the room, so the drums have two
sources rather than three — a held chord with a pulse on it (`live`), or
the beat running on its own (`solo`). And nothing in that file draws: the
app calls `Scene.step`, `Scene.kick` and `Scene.hat` from inside the
scheduler, and this takes them as callbacks so the expanse can answer in
three dimensions while the scheduler stays audio-only.

**It runs on `setInterval`, not on the frame loop**, on purpose. The frame
loop can stall — a headset dropping frames, a phone throttling a tab —
and a scheduler that stalls with it drops notes. Audio is scheduled ahead
on the audio clock and does not care what the renderer is doing.

**And it looks further ahead here than it does in the app**: 250
milliseconds rather than 120. The app runs on a page with nothing else to
do; the room runs a scheduler, a render loop and a headset's compositor on
one main thread, and at 120 ms a frame that takes longer than that — which
in a headset happens — arrives to find the next step already due and skips
it. That is the dropout. The interval is still 25 ms, so nothing is less
accurate; the window it fills is simply wide enough to survive a stalled
frame.

**How many notes are sounding at once.** A note's oscillators used to be
left running for seven release time constants after the key came up —
about −61 dB, long past hearing. At 1/32 and 160 bpm that is a four-second
tail on a forty-millisecond blip, so seventy-odd notes were running three
oscillators each for three notes of audible sound. Two things fixed it: a
note's oscillators now stop at 4.5 time constants rather than 7, and an
arp blip's release is capped at three times its own length — so a slow arp
keeps the app's half-second bloom untouched, and only 1/16 and faster are
tightened, which is exactly where the overlap was pathological.

Measured on the worst honest case — `rise`, 1/32, two octaves, 160 bpm,
beat soloed, a chord held — over about twelve seconds each. The note
count matters as much as the voice count, because the first build was
dropping notes rather than playing them cheaply:

| build | notes played | alive at once | left 2.5s after release |
| --- | --- | --- | --- |
| 7 constants, 120 ms look-ahead | 326 | 143 | 67 |
| 4.5 constants, 250 ms look-ahead | 547 | 172 | 33 |
| …and capped at 3× the step | 487–641 | **35–61** | **3–7** |
| …capped at 1× the step | 550–601 | 28–37 | 7 |

Read the first row against the second: the look-ahead alone raised the
notes played by two thirds, because the ones missing were being skipped,
which is the hiccup. The cap is what then brings the voice count down,
and `3×` costs almost nothing over `1×` while keeping a tail.

A slow arp is untouched: at 1/4 and 80 bpm thirty notes are still alive at
once, which is the app's bloom. `tools/test-voices.js` samples right
through the run rather than once at the end — a single sample that lands
in a stall reads as three voices and proves nothing — and holds the peak
under ninety.

**What a pulse changes about a held chord.** With no pulse, holding a
neuron holds its three notes down. With one, they are not sounded at all:
the scheduler plays them a note at a time instead, and the bass drops from
0.30 to 0.26 to leave room. `strum` is the in-between — sounded, but spread
by fifty milliseconds a note. That is the app's `if (!arpOn())`, and the
decision is remade if you change the pulse while a chord is still ringing.
Bending a chord that is pulsing does not re-tune any voices, because there
are none: it changes what the scheduler reads on its next step.

**What a step looks like.** The app's `step()` — the neuron flares to 0.6
and flings six sparks out along one of its own dendrites. A kick opens a
ring out of the middle of the constellation and floods the dust; a hat
brightens every star by the app's `1 + hatV * 1.8`. The one thing of the
app's deliberately left out is its camera shake: a canvas can lurch and it
reads as impact, but moving someone's head for them in a headset is how
you make them ill.

### The console

The 2D app has a look, and it is not a look made of panels. It has no
buttons, no borders, no filled rectangles and almost no words. It has
*organelles* — dark glass spheres with a tilted orbit and one electron
running round it, lit teal when they are on — strung along a filament;
beams of light with a hot round head for anything continuous; pillars of
light in a dark tube for anything with a level; and tiny lowercase
monospace, hugely letter-spaced and very dim, when a word cannot be
avoided. Touching an organelle opens a full-screen *chamber* where that
one thing is tuned, and nothing else is.

The room copies that exactly, because a generic VR panel in the middle of
it would read as a different piece of software.

**Two surfaces, not one.**

* **The chain** hangs low and near — 0.86 m up and 1.70 m out, well
  below the ring and well in front of it — where the app's `#hud` sits
  along the bottom of the page: a filament of eleven organelles, in the
  app's own order — colour, height, spread, voice · pulse, filter ·
  beat, mix · loop, play, weave. Every one of them is the same kind of
  thing, a sphere you touch, which is why the tempo does not live here:
  a beam lying among organelles read as a second kind of control, and a
  tempo belongs with the beat anyway. It is
  set low enough to be clear of the constellation rather than hung under
  it, and angled to face the eye rather than the floor.
* **A chamber** opens in front of the constellation and covers it, which
  is what the app's sheet does to its own ring. It closes on the red bead
  in its corner, or by touching the organelle that opened it again.

Eight of the organelles open a chamber, and the chambers are the app's:
the twelve-colour key ring with the two moods in the middle; five
octaves, biggest lowest; three voicings; eighteen creatures for the
eighteen voices; fourteen self-animating pulse shapes with rate, octaves,
gate and chance under them; the round XY filter pad; five pillars of
light over their creatures for the mixer; and the beat.
The last two do their work where they stand: `play` runs the loop,
`weave` arms it.

**The beat chamber is not a grid.** The app does not draw one and neither
does this: three concentric orbits round a core — kick inside, snare in
the middle, hat outside — sixteen stations each, an arm sweeping round
them, and a violet arc of swing along the front edge. Touching the core
starts and stops the beat on its own. **The tempo is in here**, as the
app's big beam along the bottom of the plate with the reading on its
head — the one place in the room where the speed of everything is set. The whole plate is one region, and
what a press means is worked out in the app's own order: the core first,
then the swing arc, then the nearest station; a drag after that goes on
painting stations with the value the press set.

**The app's drawing, not a reading of it.** `synapse-ui.js` is the app's
CSS transcribed for a canvas — the organelle's radial gradient and inner
shadows, its orbit ellipse squashed to `cos 70°`, the beam's gradient and
head, the pillar's track and cap, the filament, the separator bead, the
`.xy` haze with its inset halo, the one red thing in the app. There is no
`drawRoundedRect` anywhere in it. `synapse-glyphs.js` holds the app's
icon markup **verbatim**, as the SVG strings the app ships, and
`new Path2D(d)` parses them — so the creatures, the pulse shapes, the
pattern dots and the arrows are the app's own art rather than a
transcription that drifts from it.

**It is two canvases on two planes.** A hundred little meshes would be a
hundred draw calls and a hundred things to keep in step; two surfaces
painted and repainted only when something changes are two calls, and they
can be drawn with the app's own palette rather than with whatever a 3D
button looks like. What you press is a second, invisible plane over each:
the hit's own `uv` says which region you are on, so the room's
interactive list gains two objects.

Painting runs on **its own clock**, not the frame loop: the electrons
orbit and the app's blips pulse whether or not anything was pressed, so
the chain repaints at 12 Hz, an open chamber at 10, and the beat chamber
— which has a sweeping arm on it — at 20. A hover or a press repaints
immediately, whatever the clock is doing.

**It needs no input code of its own.** `updateHover` already builds the
right ray for whichever input is live — camera through the cursor, camera
through the finger, or straight out of the controller — so both surfaces
are handed that same ray and read their own hit from it. A press works
out what is under the ray at that instant rather than trusting the last
frame, so a tap that lands between two frames still hits what the finger
was on.

**Height and spread** are two chambers rather than one, because they are
two different thoughts: height moves the whole chord by twelves and runs
the app's −2 to +2, spread re-stacks the same three notes and runs its 0
to 2. Both go straight into `Harmony.voice(chord, oct, inv)`, the app's
own function, so a chord held in the room and the same chord in the app
come out as the same MIDI numbers. The words are the app's words, too:
Height and Spread, not Octave and Inversion.

The key steps **round the circle of fifths**, because that is how the
app's key ring is laid out. Changing it, or the mood, re-tunes all seven
neurons and re-colours them — the hue follows the root pitch class — and
stops anything ringing first, rather than leaving a chord sounding in the
wrong key.

**Things you drag rather than press**: nothing on the chain, and in the
chambers the tempo beam, the filter pad, gate, chance, the mixer's five pillars,
the three drum pillars, the swing arc, painting the beat, and a chord's
length. None of them gets drag code of its own: `grabStart` offers the
press to the console on the way down, the console takes it only if the
ray was on a region that has a drag, and from then until the release
`aim()` feeds it the same ray every frame — the three lines the bend
clock already lives on. That is why they behave identically under a
cursor, a thumb and a trigger, and why a drag that happens to finish
over an organelle does not press it.

**The chain's filter pad is a picture, not a control.** It was
draggable at first, and that was wrong twice over: four centimetres of
disc is nowhere to set a cutoff and a resonance, and anything you could
do on it was a reason never to open the big one. It shows you where the
filter is and it opens the chamber. The pad you set is the app's own
round XY, at the size the app draws it.

The room's hint bar sits across the bottom of the screen, below the
chain, and steps out of the way the moment you play something — which is
what the 2D app does with its own hint.

Leaving the expanse stops the chord, the pulse, the loop **and** the
beat. A drum track left running behind you in an empty room is a bug, not
a feature.

### The weave

The app writes a progression by dragging knots along a thin string. That
is a lovely thing with a mouse six inches from your eye and the wrong
thing in a room: at five metres a knot is a few pixels of laser, a
controller shakes with your pulse, and a thumb on a phone covers the
whole string. Ported honestly, the best edit in the app becomes the
worst control in the room.

So **the loop keeps its picture and loses its handles.** It still hangs
outside the seven on the same ellipse — every chord an arc of its own
colour, a knot where two meet, a bead running round it while it plays,
the bar you are hearing brightened so you can see where in the loop you
are. But nothing on it is grabbed. The loop is **worked in its own
chamber**, where every chord is an organelle of its own colour with its
degree and its length under it, big enough to land on with whatever you
are pointing with:

| | |
|---|---|
| **append** | turn `weave` on at the chain and play a chord; letting go writes it down, a bar long, with whatever bend you let go on |
| **select** | touch a chord's cell in the loop's chamber; touch it again to let it go |
| **re-order** | the two arrows at the foot of the chamber walk the picked chord along the loop |
| **re-length** | the beam between them, a quarter-bar at a time, floor of a quarter, ceiling of eight |
| **replace** | with a chord picked out, play one: it takes that place instead of adding one |
| **remove** | the cross takes it out and leaves the pick on whatever fell into its place |
| **play** | `play`, on the chain where it is always within reach, runs the loop and the drums re-source to it |
| **undo** | the arrow beside the cross, eighty deep, and snapshots rather than inverse edits — a whole-array copy of eight small objects costs nothing and cannot drift |

Nothing of the app's capability is lost in the move; what is lost is the
precision the drag demanded. The ceiling is the app's too: sixty-four
bars, after which a chord played while weaving is simply not written.

Three details worth keeping. The loop is **rebuilt from a signature**, not
from flags: `ribbonWatch()` compares a string of every step's degree,
bead and length plus the pick, the playing index and the key, so no
mutator has to remember to mark it dirty and none of them can forget. The
arcs are **one mesh of 240 coloured quads** with a draw range, so a loop
of two chords and a loop of forty cost the same one call. And the bead is
moved on a clock, not a frame count, so it runs the loop at the same
speed whether the room is managing ninety frames a second or five.

### What the room remembers

The 2D app writes its whole state to `localStorage` on every change and
reads it back at startup. The room is served from the same origin as the
app — `localStorage` is per-origin and paths do not divide it — so this
is not a copy of the app's store. **It is the app's store**, under the
same key, in the same shape.

Weave a progression in the room, open `chords`, and it is waiting.
Change the key there, step in here, and the room is already in it. Two
half-states fighting over one instrument would have been the wrong
answer, and a second key would have been exactly that.

Every field the app writes is written here and nothing else, so the app
can always read it back: the loop, the key and mood, tempo, filter,
mixer, the beat grid with its swing and drum levels, height, spread,
pulse, rate, octaves, gate, chance and voice. `rot` is the app's ring
rotation, which the room has no notion of — it is carried through
untouched rather than zeroed. Checked both ways against a local copy of
the app: a snapshot written by the room, loaded into the app, is
re-saved by the app byte for byte — every field read, nothing dropped —
and a state the app saved opens the room in that key, tempo and loop.
`tools/test-weave.js` covers the room's own half of it; the other half
needs `chords` served alongside, so it is not in the suite.

**The difference is when.** The app saves on every change. A filter pad
or a mixer pillar in here changes at frame rate, so the write is held
until four tenths of a second after you stop moving, and flushed on the
way out of the room and on `pagehide`. Nothing has to remember to mark
the state dirty: every console control is a region with an `act` and
sometimes a `drag`, and both are wrapped where the region is registered,
so there is no mutator left to forget.

**Reading it back is defensive.** The store is shared with another
program and will one day be written by a newer version of it, so every
field is clamped on the way in and a step that cannot be read is
dropped. A mangled store cannot put the room in a key that does not
exist, an octave it cannot leave, or a tempo the scheduler will not run.

What is deliberately *not* saved: whether the loop is playing, whether
the beat is soloed, and the latched key modulation. None of those are
state — they are things you are doing, and the app does not save them
either.

## BASSLINER303, in the room

The second project built into the room rather than linked out of it.
SYNAPSE is a place you stand in the middle of; BASSLINER is a wall of
instruments you stand in front of.

**The line is a piano roll**, the same reading the app has on a screen:
time across, pitch up, the playhead a quarter of the way in and the
line scrolling through it. Forty-eight steps on screen, so the whole of
the next bar is always visible before it arrives. Accents are lime,
everything else white, both with an ink outline, and a slide is a cable
sagging from one note into the next.

It was a road first — the line lying out ahead in the dark and
travelling toward you, depth as time. The road is gone. It read well in
a still and badly in use: a roll is something you can look at and
*know*, and a road is something you can only watch go by.

What the road left behind is the floor, which still scrolls at the rate
the sixteenths go by. It is the only thing in the room that says how
fast the line is running.

### Every panel moves

Each panel wears a white bar underneath, because that is the gesture a
Quest owner already has: grab the bar with the trigger and the panel
comes with your hand, push the left stick forward and it goes further
away, pull it back and it comes closer. On a desk the mouse wheel does
what the stick does. Both spaces wear them — SYNAPSE's chain and its
chamber, BASSLINER's roll, bar and page — and `panel-move.js` is the
one place it is written.

Three things in it that are not decoration:

The panel **keeps facing you** while you move it. A panel you can push
out to three metres and leave edge-on is a panel you cannot read, and
there is no handle on an edge to grab it back by.

The bar's **hit target is four times its height**. A 1.6 cm pill at two
metres is a quarter of a degree and nobody hits that with a controller.
The eye gets the thin pill; the ray gets a slab.

A movable panel's **group sits at the panel's centre** and everything
inside it is local. Then moving one is a position and a quaternion, and
nothing has to be recomputed from world coordinates. Both spaces had to
be changed to that shape before any of this was short.

While a panel is in your hand the left stick stops being locomotion.
Walking and shoving at once is how you lose a panel behind you.

### Arriving facing the right way

You used to come into a space turned however you happened to be turned
when you pressed Step inside, with the console round to one side.
Zeroing the rig is not enough in a headset: the rig's yaw is only half
of where someone is looking, and the headset adds its own on top. So
`faceTheSpace` cancels whatever the head is contributing rather than
assuming it is nothing, and then moves the rig so it is the *camera*,
not the rig, that lands on the origin. On a desk both corrections come
out as zero and nothing changes.

### No panels at all

BASSLINER's menus have no background. The keys, the faders and the pads
hang in the air and the room shows between them.

That has a cost, and it is worth stating because it applies to any
backless surface: **every mark has to carry its own contrast.** These
pages sit against a pale sky at the top and a near-black floor at the
bottom, and mid-grey is invisible on one of them whichever grey you
pick. So every glyph gets a white halo first and is filled in ink
after, and loose icons get the same treatment. Tinting off the paper
stops being available the moment there is no paper.

SYNAPSE keeps its printed panels. Its skin is the app's, and the app
has panels.

### What is here, and what is not

No LFOs, no scribe, no MIDI, no Drive. This is the room's version of
the app, not a port of it. What is here is everything that makes a
line: the dice, the faders that reshape it, the synth, the mixer, the
kick and the hats, the key and the scale, 303 quirks, and the style it
learned from the beats you have downloaded.

### The dice, and why the faders do not roll them

This is the app's own idea and the reason it is worth standing inside.

`makeSeed()` rolls a fixed set of dice, once. `resolve(seed, root,
scale, faders)` is a pure function of those dice and where the faders
are. Moving NOTES, SLIDES, ACCENTS, OCTAVE or VARIATION re-reads *the
same dice* and hands back a different line — the line you already have,
reshaped, not a new one. The app calls this tweaker mode and it is
always on. GENERATE is the only thing in the room that rolls.

That is what makes PREVIOUS and NEXT work: a take is a seed plus where
the faders were, so going back brings a line back whole, tweaks and
all, and generating after going back drops the takes ahead of you.

`tools/test-road.js` holds that invariant down: it takes a fader to
95%, checks the seed did not move, checks the notes did, and checks no
new take was pushed.

### Style learning, for free

The app writes what it learns from the beats you download into
`localStorage` under `b303lib`. `localStorage` is per-origin and paths
do not divide it, so `raymalonemac.github.io/vr-lab/` and
`raymalonemac.github.io/tb303gen/` share one store. The room reads that
key and builds a style from it. There is no MIDI code in here at all
and style learning still works — SETUP says MY DOWNLOADS when it found
something and NOTHING LEARNED when it did not.

It only ever reads. Nothing the room does writes to the app's library.

### The console

Two printed surfaces, the app's own acid skin painted on canvas:

A **bar** always in front of you, at about chest height: GENERATE wide
and lime on the left with the transport beside it, the four pages hard
against the right so the two groups read as two groups.

A **sheet** that stands up in front of you when you open a page —
GENERATOR, SYNTH, MIXER, SETUP — and goes away when you close it. It
stands up rather than lying flat because a sheet at waist height is off
the bottom of the view and you read it by craning. A 0.89 m page at
1.45 m fills from three degrees above the eye to thirty below, so the
only clear place left for an always-there bar is under it, at desk
height. In a headset that is where you glance anyway — and everything
moves now, so none of it is more than a suggestion.

The skin is the app's, not a VR panel style: `#f7ffd6` paper, white
cards, ink `#101113`, lime `#c6f400`, hot pink, cyan, violet; 3 px ink
borders; and a hard shadow that is a second copy of the shape offset
down in ink rather than a blur. That last one is the whole reason it
looks printed — `box-shadow: 0 4px 0 var(--ink)` has no blur radius,
and the moment you give it one the screenprint turns into a web page.
Keys shorten their shadow and drop three pixels when pressed, exactly
as the CSS does on `:active`.

The 57 icons were lifted out of the app's `IC` table by script, not
retyped, and are parsed into `Path2D`s once and cached.

**Nothing is smaller than about a degree of arc.** The sheet is 1792 px
across for 1.86 m seen from about 1.5 m, which is roughly 28 canvas
pixels to the degree; a Quest 2 resolves about 20 screen pixels to the
degree in the sweet spot. Type under about 20 canvas pixels is mush in
the headset however crisp it looks on a desk, so the smallest label on
either surface is 19.

### The sky

SYNAPSE's method, the app's palette. A `BackSide` sphere with a shader
that computes the background per pixel: no texture, so no resolution,
sharp at whatever the headset asks for and weighing nothing. The
sphere rides on the eye, because if its centre is anywhere else the
interpolated direction stops being the view direction and the floor
plane the shader intersects comes out at the wrong angle.

Three of them, and **it changes every time you generate** — new dice,
new weather:

| | |
|---|---|
| **print** | domain-warped churn posterised into flat inks: an oil-wheel light show run through a screenprinting screen |
| **smiley** | the app's own mark, hung ahead of you at about fifteen degrees across, swelling on the kick |
| **squelch** | hard rings out of the point the road runs to, opening and closing with the filter |

While it plays, *the filter* means what the filter actually did —
the peak the envelope reached on each note, accent capacitor and all,
read on a log scale before the 12 kHz ceiling, because the clamped
linear value sits pinned at its maximum for almost every setting anyone
uses and a sky that never moves is not worth driving. Stopped, it
follows the fader, so dragging CUTOFF still shows you something.

The floor is part of the same shader: a real plane, intersected with
the view ray, so its grid has true perspective and runs to the same
horizon the road does. Scrolling it is what gives the road its speed.

Two things learned building it. The first is that the acid skin is flat
fields and hard edges — the first attempt was soft airbrushed gradients
and came out as pale yellow mush, because lime only reads as lime next
to ink. Everything is posterised through a one-pixel-wide `smoothstep`
now. The second is that `atan(d.z, d.x)` puts straight ahead at *u =
0.25*, not 0.5; the smiley and the rings were both centred ninety
degrees to the right and out of frame until they were projected onto a
forward plane instead of the sphere's uv.

At most two skies are ever evaluated, and only while one is crossfading
into the next.

### The clock

The scheduler ticks from a `Worker` built out of a Blob URL, not from
`setInterval`. A `setInterval` on the main thread is throttled when the
tab is hidden and stalls whenever the main thread is busy, and in a
headset the main thread is busy; a worker is another thread and is
immune to both. If the worker cannot be built it falls back to
`setInterval`, which is worse but is not silence.

Nothing on either surface has to remember to repaint itself. `update`
takes a signature of everything the two surfaces show that can change
without a press — the transport running, a take moving, a channel going
quiet — and repaints when it differs. The next such thing is one entry
in that list rather than a paint call in a new place, and a forgotten
one is a bug that cannot happen.

Only `onBar` is a callback. A scheduler callback fires up to 250 ms
*before* the note sounds — that is what look-ahead is — so anything the
eye sees reads `transport.view` instead, which says where the road is
now rather than where the scheduler has got to. The kick flash is
derived the same way, from the step under the now-line, not from the
kick's own callback.

### Spaces, in general

`enterSpace` and `leaveSpace` no longer know the word *synapse*. A
space is anything that offers `group`, `arm`, `allOff` and `update`;
`neurons`, `console`, `touch` and the `grabConsole`/`releaseConsole`
pair are optional, and the lab asks before it uses them. `SPACES` maps
a project's `vis` to its builder, each is mounted the first time you go
and kept after, so coming back is instant and your line, your faders
and your takes survive the trip out to the lab and back.

A third one would be a builder and a line in that table.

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
- **Still in the 2D SYNAPSE and not yet in the room:** MIDI out. Everything
  else of the app is here.
- **If the audio still stutters on a headset, the next suspects are not the
  synth.** The voice count is settled (`tools/test-voices.js` holds it under
  ninety at the worst case), so what is left is the constant cost and the
  frame hitches:
  - The reverb is a **3.4-second stereo convolution**, running whether or not
    the mixer's reverb is up. Shortening the impulse, or bypassing the node
    when `mix.reverb` is 0, would both help — the first changes the room's
    sound, the second is free but only helps someone who turned it off.
  - The `AudioContext` takes **no `latencyHint`**, so it gets the smallest
    buffer the browser will give it. `'playback'`, or an explicit 0.04, would
    trade twenty to fifty milliseconds of delay between touching a neuron and
    hearing it for a buffer that survives a long frame. That is a feel
    decision, not a performance one.
  - An open chamber is a **1792 × 682 texture re-uploaded** every repaint, and
    the beat chamber draws about fifty radial gradients per paint. That upload
    is synchronous on the GL thread, so it is the most likely cause of a frame
    hitch, which is what a wider look-ahead is papering over. None of this has
    been measured on real hardware.
