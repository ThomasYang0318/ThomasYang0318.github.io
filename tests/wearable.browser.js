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
    assert.equal(await pins.count(), 6);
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
      ['lid','白色上蓋'], ['base','黑色底殼'], ['band','織帶與側扣']
    ]) {
      assert.equal(await state(), name);
      assert.equal(await label(), title);
      assert.equal(await page.locator('.reference').isVisible(), ['cpu', 'imu', 'ppg'].includes(name));
      if (name === 'ppg') {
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
      assert.ok(await page.locator('.photo-crop').evaluate(el => el.offsetWidth > 100 && el.querySelector('img').naturalWidth === 623));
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
  } finally { await page.context().close(); }

  const mobile = await open(390);
  try {
    for (const width of [320, 375, 390, 430, 768, 1024]) {
      await mobile.setViewportSize({width, height: 844});
      await mobile.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.ok(await mobile.evaluate(() => {
        const labels = [...document.querySelectorAll('[data-point]')].map(el => el.getBoundingClientRect());
        return document.documentElement.scrollWidth <= innerWidth &&
          labels.every(box => box.width > 0 && box.left >= 0 && box.right <= innerWidth);
      }), 'Labels outside the viewport at ' + width);
    }
    await mobile.setViewportSize({width: 390, height: 844});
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
    assert.ok(await still.locator('.reference').isVisible());
    assert.ok(await still.locator('#research').isVisible());
  } finally { await still.context().close(); }
  assert.deepEqual(errors, []);
  return 'All parts and views, mesh picking, rotation, zoom, keyboard, touch, language, research link, responsive labels and WebGL fallback passed.';
}
