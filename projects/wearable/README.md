# Wearable explorer

The parent page loads local JavaScript modules and a small set of local renders. The article, board views, and part descriptions remain accessible when WebGL 2 is unavailable. The site needs no build step. Keep the dictionary import in `copy.js` aligned with the version in `components/i18n.js`.

## Geometry and layout

- `model.js` builds the parts. X follows the long edge, +Y points to the lid and +Z faces the strap keeper. One model unit represents one millimetre. The enclosure envelope is 75.5 × 46 × 29.7 mm. Other dimensions, including the battery pouch, switch body, supports, and clearances, are visual approximations.
- The IMU and battery share a layer between Luckfox Pico Zero and the custom PCB. The slide switch sits at the IMU end. The USB-C socket has its own picking target and moves with the Luckfox board. The case has openings for both controls.
- J2 is aligned with the IMU header. U3, the four photodiodes, and the analog front end are on the skin side. The optical window follows the same center as U3. Viewed from below with the long header at the top, the sensor is on the left and the J2 row on the right.
- `viewer.js` projects guide lines behind the model using the mounting coordinates. The slider moves the strap and switch clear of the housing before separating the electronics. The three orthographic views hide the enclosure and switch.
- `explorer.js` manages the bilingual card, previous/next controls, optical close-up, switch and static fallback. The switch is a visual demonstration. No measurements or charging state are simulated.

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
