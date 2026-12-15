// Run with a WebGL 2 capable Playwright browser against a static server.
import assert from 'node:assert/strict';

export async function runWearableChecks(browser, baseURL) {
  const errors = [];
  async function open(width, gpu = true) {
    const context = await browser.newContext({
      viewport: { width, height: 844 }, locale: 'zh-TW',
      hasTouch: width < 600, reducedMotion: 'reduce'
    });
    await context.route('**/*', route => route.request().url().startsWith(baseURL) ? route.continue() : route.abort());
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(String(error)));
    if (!gpu) await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind === 'webgl2' ? null : original.call(this, kind, ...args);
      };
    });
    await page.goto(baseURL + '/projects/wearable.html');
    assert.equal(await page.locator('#research .studio').count(), 0);
    assert.equal(await page.locator('#device .studio').count(), 1);
    const player = page.locator('.rep-player');
    const play = player.locator('button');
    const seek = player.locator('input');
    await player.waitFor();
    const film = player.locator('video');
    await page.waitForFunction(() => document.querySelector('.rep-player video').readyState >= 1);
    const properties = await film.evaluate(video => [video.duration, video.muted, video.playsInline, video.paused]);
    assert.deepEqual(properties, [12, true, true, true]);
    assert.equal(await player.getAttribute('data-action'), 'play');
    assert.equal(await seek.inputValue(), '0');
    assert.equal(await play.getAttribute('aria-label'), '播放動畫');
    if (width > 600 && gpu) {
      await seek.fill('7.1');
      await page.waitForFunction(() => {
        const v = document.querySelector('.rep-player video');
        return !v.seeking && Math.abs(v.currentTime - 7.1) < .05;
      });
      await seek.press('End');
      assert.equal(await seek.inputValue(), '12');
      assert.equal(await player.getAttribute('data-action'), 'replay');
      await play.press('Space');
      await page.waitForFunction(() => +document.querySelector('.rep-controls input').value >= .1);
      await play.press('Space');
      assert.equal(await player.getAttribute('data-action'), 'play');
      await seek.press('Home');
      assert.equal(await seek.inputValue(), '0');
    }
    await page.locator('#research [href="#device"]').click();
    assert.equal(new URL(page.url()).hash, '#device');
    await page.locator('#device').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await page.locator(gpu ? '.studio.ready' : '.studio.static').waitFor({ timeout: 30000 });
    return page;
  }

  const page = await open(1360);
  const state = () => page.locator('.studio').getAttribute('data-view');
  const label = () => page.locator('[data-name]').innerText().then(s => s.replaceAll('\u2060', ''));
  const canvas = page.locator('.device-render');
  const pins = page.locator('[data-point]:visible');
  const click = name => page.locator('[data-select="' + name + '"]:visible').first().click();
  try {
    await page.waitForSelector('.studio.labeled');
    assert.equal(await pins.count(), 7);
    assert.equal(await page.locator('[data-select=port], [data-select=switch]').count(), 0);
    assert.doesNotMatch(await page.locator('#device').innerText(), /USB-C/);
    assert.equal(await page.locator('img[src$="hardware.jpg"], .reference').count(), 0);
    assert.equal(await page.locator('.assembly-routes, .device-stage [stroke-dasharray]').count(), 0);
    // Measure the generated solids independently of the camera and labels.
    const fit = await page.evaluate(async () => {
      const { buildDevice, mount, optX, optZ, boardZ } = await import('./wearable/model.js');
      const { positionDevice } = await import('./wearable/viewer.js');
      const model = buildDevice();
      function boxes(group) {
        return group.children.filter(n => n.isMesh).map(n => {
          n.geometry.computeBoundingBox();
          return n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld);
        });
      }
      const strap = model.band.getObjectByName('webbing').geometry;
      const buckle = model.band.getObjectByName('buckle');
      const threaded = () => {
        // In the closed pose the webbing crosses the outer bar twice,
        // on opposite faces, with a return bend inside the opening.
        let inside = false, outside = false, through = false;
        for (let i = 0; i < positions.count; i += 9) {
          const y = (positions.getY(i) + positions.getY(i + 4)) / 2 - buckle.position.y;
          const z = (positions.getZ(i) + positions.getZ(i + 4)) / 2 - buckle.position.z;
          if (z > 9 && z < 10.5) {
            inside ||= y > 1.4;
            outside ||= y < -1.4;
          }
          if (z > 1 && z < 8.8 && Math.abs(y) < .25) through = true;
        }
        return inside && outside && through;
      };
      const pane = model.base.getObjectByName('ppg-window');
      const clear = pane.parent === model.base && pane.material.transparent &&
        !pane.material.depthWrite && pane.material.opacity > 0 && pane.material.opacity < .5 &&
        pane.position.x === optX && pane.position.z === optZ + boardZ;
      const control = model.base.getObjectByName('switch');
      const fixed = control.position.clone();
      const positions = strap.attributes.position;
      const lengths = [];
      function trace() {
        let previous, first, angle, length = 0, turn = 0;
        // Opposite corners of each cross section give the centreline.
        for (let j = 0; j < positions.count; j += 9) {
          const point = [positions.getY, positions.getZ].map(read =>
            (read.call(positions, j) + read.call(positions, j + 4)) / 2);
          if (previous) {
            const dy = point[0] - previous[0], dz = point[1] - previous[1];
            length += Math.hypot(dy, dz);
            const tangent = Math.atan2(dy, dz);
            if (angle !== undefined) turn = Math.max(turn, Math.acos(Math.cos(tangent - angle)));
            angle = tangent;
          } else first = point;
          previous = point;
        }
        lengths.push(length);
        return { gap: Math.hypot(previous[0] - first[0], previous[1] - first[1]), turn };
      }
      let relaxed, unfolded, fastened, looseBuckle;
      for (let i = 0; i <= 100; i++) {
        positionDevice(model, i / 100, true);
        const shape = trace();
        if (i === 0) { relaxed = shape; looseBuckle = threaded(); }
        if (i === 100) unfolded = shape;
      }
      const endGaps = [];
      let gap = Infinity, travel = 0;
      for (let i = 0; i <= 100; i++) {
        positionDevice(model, i / 100);
        endGaps.push(trace().gap);
        if (i === 0) fastened = threaded();
        travel = Math.max(travel, control.position.distanceTo(fixed));
        model.ppg.updateMatrixWorld(true);
        model.imu.updateMatrixWorld(true);
        // Each metal finish is one batch, including pads on both faces.
        // Only the black header body sits entirely above the substrate.
        const header = boxes(model.ppg).find(b => b.min.y > model.ppg.position.y &&
          b.max.y - b.min.y > 8 && b.max.z - b.min.z < 6);
        const imuBack = Math.min(...boxes(model.imu).map(b => b.min.z));
        gap = Math.min(gap, imuBack - header.max.z);
      }
      const board = boxes(model.ppg).find(b => b.max.x - b.min.x > 67);
      return { gap, clear, x: board.min.x + board.max.x, z: board.min.z + board.max.z,
        switchZ: mount.switch.z, travel, attached: control.parent === model.base,
        continuous: model.band.children.filter(n => n.isMesh).length === 1 && !!strap.index,
        buckle: buckle.parent === model.band && fastened && looseBuckle,
        lengthChange: Math.max(...lengths) - Math.min(...lengths),
        relaxed, unfolded, closed: endGaps[0], open: endGaps.at(-1), length: lengths[0],
        layers: Object.keys(model).sort() };
    });
    assert.ok(fit.clear, 'Window must be clear and align with the emitters');
    assert.ok(fit.gap > 0, 'IMU intersects the main header');
    assert.ok(Math.abs(fit.x) < .001 && Math.abs(fit.z) < .001, 'PCB is off centre');
    assert.equal(fit.switchZ, 0);
    assert.ok(fit.attached && fit.travel === 0, 'Rocker separated from the case');
    assert.deepEqual(fit.layers, ['band','base','battery','cpu','imu','lid','ppg']);
    assert.ok(fit.continuous && fit.lengthChange < .01, 'Strap changed length');
    assert.ok(fit.buckle, 'Strap did not pass through the buckle and fold back');
    assert.ok(fit.relaxed.gap > 10 && fit.relaxed.turn < .16, 'Strap ends joined or folded too sharply');
    assert.ok(Math.abs(fit.unfolded.gap - fit.length) < .01, 'Free strap did not straighten');
    assert.ok(fit.closed > 10 && Math.abs(fit.open - fit.length) < .01, 'Loop did not straighten');
    assert.equal(await label(), '智慧重訓手環');
    await click('assembled');
    assert.equal(await state(), 'assembled');
    const slider = page.locator('.separation input');
    assert.equal(await slider.inputValue(), '0');
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(), '1');
    assert.equal(await page.locator('.separation [aria-pressed=true]').count(), 0);
    await slider.press('End');
    await page.waitForSelector('.studio.labeled');
    // Zoom was removed in #28: plus must not change the view, rotating hides the labels.
    await canvas.press('+');
    await page.waitForSelector('.studio.labeled');
    for (let i = 0; i < 3; i++) await canvas.press('ArrowLeft');
    await page.waitForSelector('.studio:not(.labeled)');
    await canvas.press('Home');
    await page.waitForSelector('.studio.labeled');
    await click('band');
    const sources = page.locator('.sources a');
    for (const [name, title, makers] of [
      ['band','黑色織帶',[]], ['lid','白色上蓋',[]], ['cpu','Luckfox Pico Zero',['www.luckfox.com']],
      ['imu','九軸 IMU',['learn.sparkfun.com','www.st.com']], ['battery','鋰電池',[]],
      ['ppg','五波長 PPG',['specs.marktechopto.com','www.vishay.com','www.analog.com']],
      ['base','黑色底殼',[]]
    ]) {
      assert.equal(await state(), name);
      assert.equal(await label(), title);
      assert.equal(await page.locator('[data-order]').innerText().then(text => text.slice(-2)), '07');
      assert.equal(await page.locator('[data-power]').isVisible(), name === 'base');
      assert.deepEqual(await sources.evaluateAll(links => links.map(a => a.hostname)), makers);
      assert.ok(await sources.evaluateAll(links => links.every(a =>
        a.protocol === 'https:' && a.target === '_blank' && a.relList.contains('noopener'))));
      if (name === 'battery') {
        assert.match(await page.locator('[data-description]').innerText(), /IMU/);
        await page.locator('[data-previous]').click();
        assert.equal(await state(), 'imu');
        await page.locator('[data-next]').click();
        assert.equal(await state(), 'battery');
      }
      if (name === 'band' || name === 'base') {
        const inspect = page.locator('[data-inspect]');
        await inspect.click();
        assert.equal(await inspect.getAttribute('aria-pressed'), 'true');
        assert.equal(await slider.inputValue(), '0');
        assert.match(await page.locator('[data-description]').innerText(), name === 'band' ? /小扣環後反折/ : /支柱/);
        await inspect.click();
        assert.equal(await slider.inputValue(), '100');
      }
      if (name === 'base') {
        const toggle = page.locator('[data-power]');
        assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
        // Project both ends of the actual rocker into the lower housing view.
        await canvas.scrollIntoViewIfNeeded();
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const box = await canvas.boundingBox();
        const scale = Math.min(box.width / 105, box.height / 86);
        for (const z of [-3,-3,3,3]) {
          const x = -39*Math.cos(.91)+z*Math.sin(.91);
          const y = .2*Math.cos(.58)+(39*Math.sin(.91)+z*Math.cos(.91))*Math.sin(.58);
          await page.mouse.click(box.x+box.width/2+x*scale, box.y+box.height/2+y*scale);
          assert.equal(await toggle.getAttribute('aria-pressed'), String(z > 0));
        }
      }
      if (name === 'ppg') {
        const optics = page.locator('[data-inspect]');
        await optics.click();
        assert.equal(await optics.getAttribute('aria-pressed'), 'true');
        assert.match(await page.locator('[data-description]').innerText(), /670.*770.*810.*850.*950.*6.5 mm/);
        assert.match(await sources.first().innerText(), /MTMD6788594SMT6/);
        await optics.click();
        assert.match(await sources.nth(1).innerText(), /VEMD8082/);
        await page.locator('[data-language-toggle]').click();
        assert.equal(await label(), 'Five-wavelength PPG');
        await page.locator('[data-language-toggle]').click();
        assert.equal(await label(), title);
      }
      await page.locator('[data-next]').click();
    }
    assert.equal(await state(), 'assembled');
    for (const projection of ['top', 'side', 'bottom']) {
      await click(projection);
      assert.equal(await state(), projection);
      assert.equal(await page.locator('.view-options [aria-pressed=true]').getAttribute('data-select'), projection);
      assert.ok(await page.locator('[data-previous]').isVisible());
    }
    await page.locator('[data-home]').click();
    await page.waitForSelector('.studio.labeled');
    await page.locator('#device').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    const box = await canvas.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x + 110, y + 25, {steps: 4});
    await page.mouse.up();
    await page.waitForSelector('.studio:not(.labeled)');
    assert.equal(await state(), 'exploded');
    await canvas.press('Home');
    await page.waitForSelector('.studio.labeled');
    // Pick a point on the mesh by following the label's leader, not the button.
    const spot = await page.locator('[data-point=cpu]').evaluate(el => {
      const rect = el.getBoundingClientRect();
      return [rect.left - parseFloat(el.style.getPropertyValue('--reach')) - 15, rect.top + rect.height / 2 - 9];
    });
    await page.mouse.click(...spot);
    assert.equal(await state(), 'cpu');
    await page.locator('.return-all').click();
    await click('assembled');
    await page.locator('[data-next]').click();
    assert.equal(await state(), 'band');
    assert.equal(await page.locator('[data-inspect]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-inspect]').click();
    assert.equal(await slider.inputValue(), '100');
    await click('bottom');
    assert.equal(await sources.count(), 3);
    assert.equal(new URL(page.url()).hash, '#device');
  } finally { await page.context().close(); }

  const mobile = await open(390);
  try {
    for (const width of [320, 375, 390, 430, 768, 1024]) {
      await mobile.setViewportSize({width, height: 844});
      await mobile.locator('#device').evaluate(el => el.scrollIntoView({behavior:'instant'}));
      await mobile.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.ok(await mobile.evaluate(() => {
        const labels = [...document.querySelectorAll('[data-point]')].map(el => el.getBoundingClientRect());
        return document.documentElement.scrollWidth <= innerWidth &&
          labels.length === 7 && labels.every(box => box.width > 0 && box.left >= 0 && box.right <= innerWidth) &&
          [...document.querySelectorAll('[data-point]')].every(el => {
            const r = el.getBoundingClientRect();
            return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2) === el;
          });
      }), 'Labels outside the viewport at ' + width);
    }
    await mobile.setViewportSize({width: 390, height: 844});
    await mobile.locator('#device').evaluate(el => el.scrollIntoView({behavior:'instant'}));
    await mobile.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const imu = await mobile.locator('[data-point=imu]').boundingBox();
    await mobile.mouse.move(imu.x + imu.width/2, imu.y + imu.height/2);
    await mobile.mouse.down();
    await mobile.mouse.move(imu.x + 98, imu.y + imu.height/2, {steps: 4});
    await mobile.mouse.up();
    await mobile.waitForSelector('.studio:not(.labeled)');
    assert.equal(await mobile.locator('.studio').getAttribute('data-view'), 'exploded');
    await mobile.locator('[data-home]').tap();
    await mobile.waitForSelector('.studio.labeled');
    for (const id of ['band', 'base', 'battery']) {
      await mobile.locator('[data-point='+id+']').tap();
      assert.equal(await mobile.locator('.studio').getAttribute('data-view'), id);
      await mobile.locator('[data-home]').tap();
      await mobile.waitForSelector('.studio.labeled');
    }
    await mobile.locator('[data-point=ppg]').tap();
    assert.equal(await mobile.locator('.studio').getAttribute('data-view'), 'ppg');
    await mobile.locator('[data-home]').tap();
    await mobile.waitForSelector('.studio.labeled');
  } finally { await mobile.context().close(); }

  const still = await open(375, false);
  try {
    assert.ok(await still.locator('.still:visible').evaluate(img => img.naturalWidth > 0));
    assert.ok(await still.locator('.utilities').isHidden());
    assert.ok(await still.locator('.separation input').isHidden());
    await still.locator('[data-select=assembled]').click();
    // A previously hidden lazy image is requested after the next viewport check.
    await still.waitForFunction(() => {
      const img = document.querySelector('.still:not([hidden])');
      return img?.complete && img.naturalWidth > 0;
    }, null, { timeout: 5000 });
    await still.locator('.still:visible').evaluate(img => img.decode());
    assert.match(await still.locator('.still:visible').getAttribute('src'), /assembled.webp$/);
    await still.locator('[data-select=side]').click();
    assert.match(await still.locator('.still:visible').getAttribute('src'), /side.webp$/);
    const posters = await still.locator('img[data-still]').evaluateAll(async images => {
      return await Promise.all(images.map(async img => {
        img.loading = 'eager';
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 60;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img,0,0,60,60);
        const rgba = ctx.getImageData(0,0,60,60).data;
        return rgba.filter((v,i) => i % 4 === 3 && v > 0).length;
      }));
    });
    assert.equal(posters.length,14);
    await still.locator('[data-select=assembled]').click();
    await still.locator('[data-next]').click();
    assert.match(await still.locator('.still:visible').getAttribute('src'), /band-loop.webp$/);
    await still.locator('[data-inspect]').click();
    assert.match(await still.locator('.still:visible').getAttribute('src'), /band.webp$/);
    await still.locator('[data-inspect]').click();
    assert.match(await still.locator('.still:visible').getAttribute('src'), /band-loop.webp$/);
    await still.locator('[data-previous]').click();
    assert.equal(await still.locator('.studio').getAttribute('data-view'), 'base');
    await still.locator('[data-inspect]').click();
    assert.match(await still.locator('.still:visible').getAttribute('src'), /base-window.webp$/);
    assert.match(await still.locator('[data-description]').innerText(), /透明窗/);
    await still.locator('[data-inspect]').click();
    assert.match(await still.locator('.still:visible').getAttribute('src'), /base.webp$/);
    await still.locator('[data-select=bottom]').click();
    assert.equal(await still.locator('.sources a').count(), 3);
    assert.ok(posters.every(count => count > 50), 'Blank static preview');
    assert.ok(await still.locator('#research').isVisible());
  } finally { await still.context().close(); }
  assert.deepEqual(errors, []);
  return 'Curl animation, seven parts, threaded strap, attached rocker, sources, three views, optics, mesh picking, keyboard, touch, language, article links and 14 static renders passed.';
}
