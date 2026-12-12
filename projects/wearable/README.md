# Wearable explorer

The parent page loads local JavaScript modules and a small set of local renders. The article, board views, and part descriptions remain accessible when WebGL 2 is unavailable. The site needs no build step. Keep the dictionary import in `copy.js` aligned with the version in `components/i18n.js`.

## Geometry and layout

- In `model.js`, X follows the long edge, +Y points to the lid and +Z faces USB-C. One model unit represents one millimetre. The main case measures 75.5 × 46 × 29.7 mm excluding the lateral strap loops. The lid is white. The case, loops and webbing are black. The eyelet thickness, switch, battery and clearances are estimates.
- The green board is centred under the computer. The battery and IMU share the space in between. A 0/1 rocker sits at the centre of the short wall nearest the IMU. Both sides of the rocker respond to presses in the detail view.
- The USB-C receptacle moves with the computer. A recess lets the plug housing reach the connector while the boards stay centred. The interface supplies power and carries data. Battery charging would require a separate circuit. See the [Luckfox Pico Zero schematic](https://github.com/LuckfoxTECH/Luckfox-Pico-docs/blob/main/Hardware/Schematic/Luckfox-Pico-Zero.pdf) for H2 and D23.
- J2 is aligned with the IMU header. U3, the four photodiodes, and the analog front end are on the skin side. The optical window follows the same center as U3. Viewed from below with the long header at the top, the sensor is on the left and the J2 row on the right.
- `positionDevice()` in `viewer.js` drives both assembly and disassembly. The strap retracts at the two slots before moving sideways. The rocker clears its opening before it turns. Unselected layers fade in place to preserve board clearances. The three orthographic views hide the enclosure and switch.
- `explorer.js` manages the bilingual card, part controls, inspection views and static fallback. The base view can seat the PCB on its supports. The USB-C view can show the connection through the case. PPG inspection centres the emitter. The switch is a visual demonstration.

## Local checks

Serve the repository root over HTTP and open `/projects/wearable.html`. Run `runWearableChecks(browser, baseURL)` from `tests/wearable.browser.js` with a WebGL 2 capable Playwright browser. The existing language and typography checks cover the rest of the article.

The 14 WebP assets are transparent renders of the model. The stills use the names in `data-still`, except that `exploded` maps to `assembly.webp`. The three board projections also serve as links in the research section. The page uses no prototype photographs.

## Renderer dependency

The bundled renderer is Three.js r180 under the MIT license in `vendor/THREE-LICENSE.txt`. The browser uses `vendor/three.min.js` directly. To rebuild the selected exports with a temporary Node toolchain, run these commands from this directory.

```sh
workdir=$(mktemp -d)
cp vendor/entry.mjs "$workdir/entry.mjs"
npm install --prefix "$workdir" --no-save --no-package-lock three@0.180.0 esbuild@0.25.11
"$workdir/node_modules/.bin/esbuild" "$workdir/entry.mjs" --bundle --format=esm --minify --legal-comments=inline --outfile=vendor/three.min.js
node -e "const fs=require('node:fs'),f='vendor/three.min.js'; fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/[ \t]+$/gm,''))"
```
