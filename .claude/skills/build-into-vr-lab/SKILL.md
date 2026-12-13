---
name: "build-into-vr-lab"
description: "Use when Ray asks for a VR version of one of his apps, or to build one of his projects into VR LAB. Holds every decision already settled across SYNAPSE and BASSLINER303, so the build starts at the code instead of at a round of questions."
---

# Building one of Ray's apps into VR LAB

VR LAB (`raymalonemac/vr-lab`, live at
`https://raymalonemac.github.io/vr-lab/`) is a WebXR room where his
projects stand on plinths. Two are built *into* the room rather than
linked out of it: SYNAPSE (`vis: 'synapse'`) and BASSLINER303
(`vis: 'roll'`).

**Do not ask him the questions below. They are answered.** Ask only
about something genuinely specific to the app in front of you that
these do not cover, and ask it once, in the same message you start
work. The default is to build.

## What is already decided

| | |
|---|---|
| Where it lives | Its own place, its own expanse, like SYNAPSE and the road. Not a panel in the main room. |
| How you get there | Its plinth. Set `vr: true` on its entry in `projects.js`; the card grows a third button. |
| The look | **The app's own skin, rebuilt on canvas.** Never a generic VR panel. He has said this in those words: "the app has a distinct feel and I want to have that in VR." |
| The background | A shader on a `BackSide` sphere — no texture, so no resolution — in the app's own palette. **Several of them, and it changes every time you press Generate.** |
| Stars | No. |
| Scope | Everything the app does *to the thing it makes*. Leave out MIDI out, file export, cloud storage, and side tools (a scribe, a scope). Say in the README that they are deliberately absent. |
| Generate | Rolls, starts playback if stopped, changes the sky. Arriving in the room does not autoplay. |
| Language | `const LANG` at the top of `index.html`. English unless he says otherwise. |
| The hub page | **Do not add VR LAB to `raymalonemac.github.io`.** Standing instruction. |

Follow `ray-malone-project-style` for everything about *him* — terse,
exact commands, no first name, back claims with sources. The
neumorphism in that skill is for his 2D apps and the lab's own
furniture; inside a space, the app's own skin wins.

## The shape of a space

One module, `<name>-vr.js`, exporting `mount({ THREE, scene, camera, T })`.
It must return `group`, `arm`, `allOff` and `update(t, dt, hovered, raycaster)`.
`neurons`, `console`, `touch`, `aim`, `grabConsole`/`releaseConsole`,
`hold`/`letGo`/`neuronOf` are optional and the lab asks before it uses
each one.

Register it in `SPACES` in `index.html`, keyed by the project's `vis`.
`enterSpace(vis)` takes a key and will not guess.

Split it the way both existing spaces are split, because it is what
makes them testable:

- `<name>-pattern.js` — **pure**. No audio, no DOM. The generator and
  anything that describes what it made.
- `<name>-engine.js` — the audio graph, lifted node for node from the
  app. Do not redesign the sound.
- `<name>-transport.js` — the scheduler.
- `<name>-glyphs.js` — the app's icons, **lifted by script, not
  retyped**, parsed to `Path2D` once and cached.
- `<name>-ui.js` — the app's skin as canvas drawing primitives.
- `<name>-sky.js` — the backgrounds.

## Things learned the hard way

Each of these cost a round of looking at a screenshot and going back.
Build them in from the start.

**Type: a degree of arc is the floor.** Work out the canvas pixels per
degree (canvas width ÷ how many degrees the surface subtends from where
you stand) and let nothing be smaller than that. A Quest 2 resolves
about 20 screen pixels to the degree in the sweet spot. On a 1792 px
sheet at 1.86 m seen from 1.5 m that put the smallest label at 19 px —
about double what looks right on a desk.

**A sheet stands up, it does not lie flat.** A page at waist height is
off the bottom of the view and you read it by craning. Put the
always-there bar at about chest height and the page standing up behind
it; let the bar's top edge clip a couple of centimetres of its foot,
the way a desk clips a screen behind it.

**Nothing repaints itself.** Take a signature of everything the
surfaces show that can change without a press — transport running, take
moving, a channel going quiet — and compare it in `update`. Otherwise
the PLAY key keeps its play triangle while the thing runs, and the next
control you add has the same bug.

**The app's skin is flat fields and hard edges.** A screenprint, not an
airbrush. Posterise through a one-pixel `smoothstep`; no blurs, no
gradients. The hard shadow is a second copy of the shape offset down in
ink — that is exactly what `box-shadow: 0 4px 0 var(--ink)` is, and the
moment you give it a blur radius it stops looking printed.

**In a sky shader, `atan(d.z, d.x)` puts straight ahead at u = 0.25,
not 0.5.** Anything that must face the viewer needs a forward-plane
projection, not sphere uv. And put the sphere's centre **on the eye**,
or the interpolated direction stops being the view direction.

**A floor is a plane you intersect the view ray with**, not a vertical
gradient. Scrolling it is what gives motion its speed.

**Depth is the dimension you have and a screen does not.** Use it for
whatever the app's main axis is — time, in both spaces so far. But
anything laid along the centre line collapses to nothing by the
horizon: spread the other dimension *across*, and keep the vertical for
a small lift.

**Nothing may cover a control.** If things travel toward the viewer,
fade them out just behind the console.

**A flash is a swell of a third, not a doubling.** At two metres a
doubled orb is a beach ball.

**Tick the scheduler from a `Worker`**, built from a Blob URL, falling
back to `setInterval` on error. `setInterval` on the main thread is
throttled when hidden and stalls when the main thread is busy, and in a
headset it is busy. Keep the look-ahead at 0.25 s.

**A scheduler callback fires before the sound.** Anything the eye sees
reads a `view` object — where the music is *now* — not a callback.

**Cap release at a multiple of the note's own length.** Voices pile up
fast; `dur * 3` was the number that held. `tools/test-voices.js` counts
oscillators against their eventual stop times and samples repeatedly,
taking the max, because one sample landing in a stall reads as three
voices and proves nothing.

## localStorage is shared

`localStorage` is per-origin and paths do not divide it, so
`raymalonemac.github.io/vr-lab/` sees everything written by
`/chords/`, `/tb303gen/` and the rest. Anything an app learned is
already there to read. **Read it, never write it** — the app owns its
own keys. Read defensively: clamp every field on the way in and drop
anything unreadable, because a newer version of the app will one day
have written it.

## No secrets in the page

GitHub Pages serves the built site publicly. No API key in the page, in
the repo, or in any client-side JS, whatever the feature. A Cloudflare
Worker holding the key as a secret is the right shape. (A Google OAuth
*client id* is public by design and is not this problem.)

## Finishing

1. `vr: true` on the project's entry in `projects.js`.
2. The space registered in `SPACES` in `index.html`.
3. Any new word in **both** string tables in `index.html`, en and fr.
4. A hint-bar line for the space, picked by `spaceId` in `hudText()`.
5. `tools/test-<name>.js`, driven headless with Playwright. Go in
   through the front door — open the plinth's card and press its
   third button — not by calling `enterSpace` yourself. Hold down the
   app's one real invariant (for BASSLINER, that a fader reshapes the
   line without touching the dice), a real pointer drag end to end,
   that leaving stops everything, and that coming back finds your work
   where you left it.
6. Re-run every suite in `tools/`: they all drive `index.html`.
7. A README section in the room's own voice: what the space is, and
   *why* each thing that went wrong went wrong.
8. Commit in steps with messages that say what was learned, and push.

Chromium and Playwright are pre-installed in the cloud container.
Serve the folder on a port and drive it; the fastest way to iterate on
a console's layout is to dump the canvas with `toDataURL` and look at
that, not at the 3D.

## What he has said, verbatim

- "the console and any menu in vr needs to look like the app, i dont
  want to see a regular style panel or interface, the app has a
  distinct feel and I want to have that in VR"
- "a total redesign in the style of synapse"
- "generate acid style rendered background in ultra high res using same
  method as synapse" · "alternate on new generation" · "no stars."
- "less testing. plow ahead until all done"

That last one is the working mode: build every remaining step
continuously, committing as you go, without stopping to ask between
them.
