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

    index.html              the whole room
    lib/three.module.js     three.js r187, vendored (MIT)
    lib/three.core.js
    lib/three.LICENSE

## Controls

| | VR | Browser |
|---|---|---|
| walk | left stick | W A S D, Shift to hurry |
| look | head | mouse, after clicking the canvas |
| turn | right stick, 30° snaps | mouse |
| teleport | hold right trigger, release to go | — |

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
- **Opening a project will mean leaving VR.** Inside an immersive session a
  page cannot render another site: `dom-overlay` is specified for AR only and
  the Quest browser rejects it for `immersive-vr`. So a plinth ends the
  session and opens the app, until that project has a VR version of its own.
