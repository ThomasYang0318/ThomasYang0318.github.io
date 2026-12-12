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
    await page.locator(gpu ? '.studio.ready' : '.studio.static').waitFor({ timeout: 15000 });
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
    assert.equal(await pins.count(), 9);
    assert.equal(await page.locator('img[src$="hardware.jpg"], .reference').count(), 0);
    assert.equal(await page.locator('.assembly-routes, .device-stage [stroke-dasharray]').count(), 0);
    // Measure the generated solids independently of the camera and labels.
    const fit = await page.evaluate(async () => {
      const { buildDevice, mount } = await import('./wearable/model.js');
      const { positionDevice } = await import('./wearable/viewer.js');
      const model = buildDevice();
      function boxes(group) {
        return group.children.filter(n => n.isMesh).map(n => {
          n.geometry.computeBoundingBox();
          return n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld);
        });
      }
      let gap = Infinity;
      for (let i = 0; i <= 100; i++) {
        positionDevice(model, i / 100);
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
      return { gap, x: board.min.x + board.max.x, z: board.min.z + board.max.z,
        switchZ: mount.switch.z };
    });
    assert.ok(fit.gap > 0, 'IMU intersects the main header');
    assert.ok(Math.abs(fit.x) < .001 && Math.abs(fit.z) < .001, 'PCB is off centre');
    assert.equal(fit.switchZ, 0);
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
    await canvas.press('+');
    await page.waitForSelector('.studio:not(.labeled)');
    await canvas.press('Home');
    await page.waitForSelector('.studio.labeled');
    await click('cpu');
    for (const [name, title] of [
      ['cpu','Luckfox Pico Zero'], ['imu','LSM9DS0 · IMU'], ['ppg','五波長 PPG'],
      ['battery','鋰電池'], ['port','USB-C 供電與資料'], ['switch','0／1 翹板開關'],
      ['lid','白色上蓋'], ['base','黑色底殼'], ['band','黑色織帶']
    ]) {
      assert.equal(await state(), name);
      assert.equal(await label(), title);
      assert.equal(await page.locator('[data-order]').innerText().then(text => text.slice(-2)), '09');
      if (name === 'battery') {
        assert.match(await page.locator('[data-description]').innerText(), /IMU/);
        await page.locator('[data-previous]').click();
        assert.equal(await state(), 'ppg');
        await page.locator('[data-next]').click();
        assert.equal(await state(), 'battery');
      }
      if (name === 'port') {
        const text = await page.locator('[data-description]').innerText();
        assert.match(text, /Luckfox Pico Zero/);
        assert.match(text, /獨立的充電管理電路/);
      }
      if (name === 'port' || name === 'base') {
        const inspect = page.locator('[data-inspect]');
        await inspect.click();
        assert.equal(await inspect.getAttribute('aria-pressed'), 'true');
        assert.equal(await slider.inputValue(), '0');
        assert.match(await page.locator('[data-description]').innerText(), name === 'port' ? /凹槽/ : /支柱/);
        await inspect.click();
        assert.equal(await slider.inputValue(), '100');
      }
      if (name === 'switch') {
        const toggle = page.locator('[data-power]');
        assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
        await canvas.click();
        assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
        const box = await canvas.boundingBox();
        for (const fraction of [.63, .63, .37, .37]) {
          await page.mouse.click(box.x+box.width*fraction,box.y+box.height/2);
          assert.equal(await toggle.getAttribute('aria-pressed'), String(fraction > .5));
        }
      }
      if (name === 'ppg') {
        const optics = page.locator('[data-inspect]');
        await optics.click();
        assert.equal(await optics.getAttribute('aria-pressed'), 'true');
        assert.match(await page.locator('[data-description]').innerText(), /MTMD6788594SMT6/);
        await optics.click();
        assert.match(await page.locator('[data-description]').innerText(), /VEMD8082/);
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
    await page.locator('.research-link').click();
    assert.equal(new URL(page.url()).hash, '#research');
    await page.locator('[data-board=bottom]').click();
    assert.equal(await state(), 'bottom');
    assert.equal(new URL(page.url()).hash, '#device');
  } finally { await page.context().close(); }

  const mobile = await open(390);
  try {
    for (const width of [320, 375, 390, 430, 768, 1024]) {
      await mobile.setViewportSize({width, height: 844});
      await mobile.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.ok(await mobile.evaluate(() => {
        const labels = [...document.querySelectorAll('[data-point]')].map(el => el.getBoundingClientRect());
        return document.documentElement.scrollWidth <= innerWidth &&
          labels.length === 9 && labels.every(box => box.width > 0 && box.left >= 0 && box.right <= innerWidth) &&
          [...document.querySelectorAll('[data-point]')].every(el => {
            const r = el.getBoundingClientRect();
            return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2) === el;
          });
      }), 'Labels outside the viewport at ' + width);
    }
    await mobile.setViewportSize({width: 390, height: 844});
    const imu = await mobile.locator('[data-point=imu]').boundingBox();
    await mobile.mouse.move(imu.x + imu.width/2, imu.y + imu.height/2);
    await mobile.mouse.down();
    await mobile.mouse.move(imu.x + 98, imu.y + imu.height/2, {steps: 4});
    await mobile.mouse.up();
    await mobile.waitForSelector('.studio:not(.labeled)');
    assert.equal(await mobile.locator('.studio').getAttribute('data-view'), 'exploded');
    await mobile.locator('[data-home]').tap();
    await mobile.waitForSelector('.studio.labeled');
    for (const id of ['port', 'switch', 'battery']) {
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
    assert.ok(posters.every(count => count > 50), 'Blank static preview');
    assert.ok(await still.locator('#research').isVisible());
  } finally { await still.context().close(); }
  assert.deepEqual(errors, []);
  return 'Nine parts, three board views, optical close-up, rocker switch, mesh picking, zoom, keyboard, mobile touch targets, language, article links and 14 fallback renders passed.';
}
