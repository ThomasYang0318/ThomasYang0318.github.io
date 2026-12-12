# Wearable explorer

The parent HTML page loads only local modules. The article, system diagram, and both assembly views remain available without WebGL. The original hardware image is displayed using crop rectangles in `parts.js`, measured in pixels from the top left of the 623 × 556 image. Keep the dictionary import in `copy.js` aligned with the version in `components/i18n.js`.

## Model

- `model.js` builds six independently selectable groups. X is the long side, +Y points to the cover, +Z points to the keeper. One model unit represents one millimetre. Only the 75.5 × 46 × 29.7 mm case envelope is dimensioned from the project description.
- `viewer.js` controls camera framing, picking, touch, and separation. The three board views hide the case. The PPG is on the skin-facing side of the custom PCB. The IMU is mounted between boards.
- The strap, supports, aperture, contacts, silkscreen, traces and internal spacing approximate visible features. The photographs do not locate the battery. It is omitted. This reconstruction is for illustration.
- `explorer.js` manages the card and controls independently so the photo views still work when WebGL 2 is unavailable. `assembly.webp` and `assembled.webp` are transparent renders of the exploded and assembled poses.

## Local checks

Serve the repository root over HTTP and open `/projects/wearable.html`. Run `runWearableChecks(browser, baseURL)` from `tests/wearable.browser.js` with a WebGL 2 capable Playwright browser. The existing language and typography checks cover the rest of the article.

## Renderer dependency

The bundled renderer is Three.js r180 under the MIT license in `vendor/THREE-LICENSE.txt`. The browser uses `vendor/three.min.js` directly. To rebuild the selected exports with a temporary Node toolchain, run these commands from this directory.

```sh
workdir=$(mktemp -d)
cp vendor/entry.mjs "$workdir/entry.mjs"
npm install --prefix "$workdir" --no-save --no-package-lock three@0.180.0 esbuild@0.25.11
"$workdir/node_modules/.bin/esbuild" "$workdir/entry.mjs" --bundle --format=esm --minify --legal-comments=inline --outfile=vendor/three.min.js
node -e "const fs=require('node:fs'),f='vendor/three.min.js'; fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/[ \t]+$/gm,''))"
```
