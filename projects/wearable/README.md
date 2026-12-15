# Wearable explorer

The article opens with a 12-second 3D film of one dumbbell curl. The camera follows the wrist through the lift and descent. A macro shot of the transparent PPG window follows at 5.5 seconds. At 8.5 seconds the two signals meet on a phone. The exercise, timings, signal traces and estimated effort are illustrative.

`tracking.mp4` contains the silent footage at 24 fps. `rep.js` draws both language variants over the same frames, including a screen transform matched to the phone shot. When replacing the footage, update the cut times, transform and `tracking.webp` poster together. Playback starts once when visible, pauses out of view and respects reduced motion. A pair of product stills covers media errors and browsers without MP4 or Canvas 2D support.

The interactive figure is in the hardware section at `projects/wearable.html#device`. An intersection observer starts the local WebGL 2 renderer as the section approaches. No build step is needed.

## Geometry and interaction

- `model.js` uses millimetres. X follows the long edge, +Y points to the white lid and +Z faces the opening in the black wall. The device envelope is 75.5 × 46.0 × 29.7 mm. The side loops, switch, battery, strap closure and internal clearances are illustrative.
- The seven selectable parts are the strap, lid, computer, IMU, battery, sensor board and lower enclosure. The socket stays on the computer. The 0/1 rocker pivots within the wall nearest the IMU. Its position remains fixed relative to the case.
- The custom PCB is centred on four supports. Its optical window follows the offset emitter. The IMU header aligns with J2. The battery shares the space between boards with the IMU. The skin-facing side carries the light source, four photodiodes, analog front end and voltage regulator.
- The strap layer groups a small rectangular buckle with a continuous indexed webbing mesh. The free end folds back around the outer bar. As the two sides move apart, the fold moves along the fabric until the rounded tip clears the frame. The centreline length stays constant. `positionDevice()` draws the webbing and buckle through the slots before laying them flat. The slider reverses the same path. In isolation the fabric relaxes into an oval before unrolling. A repeating weave texture and a narrow selvedge follow the fabric throughout the transition.
- The lower enclosure view can seat the board and operate the rocker. Seating the board turns the case over to show all four detectors through the transparent cover. Layer transitions multiply the original material opacity to preserve the reflection on this window. The optical module button switches the card to the U3 and D1–D4 specifications. The three board projections hide the enclosure, lid and strap.
- `parts.js` pairs each component with the applicable manufacturer or module documentation. Only list verified models. Keep the dictionary import in `copy.js` aligned with `components/i18n.js`.

## Local checks

Serve the repository root over HTTP and open `/projects/wearable.html#device`. Call `runWearableChecks(browser, baseURL)` in `tests/wearable.browser.js` with a WebGL 2 capable Playwright browser. The checks include the geometry, transitions, picking, product links, translations, touch layouts and static fallback.

The 14 transparent WebP renders keep the seven parts, both strap shapes, the fitted optical window, three board views, assembly and teardown available when WebGL is unavailable. Names match `data-still`, except for `exploded` which maps to `assembly.webp`.

## Renderer dependency

The bundled renderer is Three.js r180 under the MIT license in `vendor/THREE-LICENSE.txt`. The browser uses `vendor/three.min.js` directly. To rebuild the selected exports with a temporary Node toolchain, run these commands from this directory.

```sh
workdir=$(mktemp -d)
cp vendor/entry.mjs "$workdir/entry.mjs"
npm install --prefix "$workdir" --no-save --no-package-lock three@0.180.0 esbuild@0.25.11
"$workdir/node_modules/.bin/esbuild" "$workdir/entry.mjs" --bundle --format=esm --minify --legal-comments=inline --outfile=vendor/three.min.js
node -e "const fs=require('node:fs'),f='vendor/three.min.js'; fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/[ \t]+$/gm,''))"
```
