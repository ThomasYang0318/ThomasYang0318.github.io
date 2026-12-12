import assert from 'node:assert/strict';
import { projectLookup } from '../data/projects.js';
import { exhibits } from '../data/exhibits.js';

export async function runPortfolioChecks(browser, baseURL) {
  const context = await browser.newContext({
    locale: 'en-US', reducedMotion: 'reduce', hasTouch: true, viewport: { width: 1280, height: 920 }
  });
  try {
    await context.route('**/*', route => route.request().url().startsWith(baseURL) ? route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.setDefaultTimeout(8000);
    await page.goto(baseURL + '/');
    const canvas = page.locator('.interactive canvas');
    const play = page.locator('[data-playback]');
    const language = page.locator('[data-language-toggle]');
    await canvas.waitFor();
    const snapshot = () => canvas.evaluate(element => {
      const pixels = element.getContext('2d').getImageData(0, 0, element.width, element.height).data;
      let hash = 0;
      for (let i = 3; i < pixels.length; i += 4) hash = (Math.imul(hash, 31) + pixels[i]) >>> 0;
      return hash;
    });
    assert.equal(await play.getAttribute('data-playing'), 'false');
    const first = await snapshot();
    assert.notEqual(first, 0);
    await canvas.press('ArrowRight');
    assert.notEqual(await snapshot(), first);
    await canvas.press('Home');
    assert.equal(await snapshot(), first);
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .7, box.y + box.height / 2, { steps: 4 });
    await page.mouse.up();
    assert.notEqual(await snapshot(), first);
    await page.locator('[data-reset]').click();
    assert.equal(await snapshot(), first);
    await canvas.press('Space');
    assert.equal(await play.getAttribute('data-playing'), 'true');
    await play.click();
    assert.equal(await play.getAttribute('data-playing'), 'false');

    await page.setViewportSize({ width: 375, height: 812 });
    const frames = new Set();
    for (const action of ['run', 'squat', 'jump']) {
      const button = page.locator('[data-pose="' + action + '"]');
      await button.tap();
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      frames.add(await snapshot());
    }
    assert.equal(frames.size, 3);
    await language.tap();
    assert.equal(await page.locator('[data-pose][aria-pressed="true"]').innerText(), '跳躍');
    assert.equal(await play.getAttribute('aria-label'), '播放動作');
    const smallTargets = await page.locator('[data-lab] button').evaluateAll(buttons =>
      buttons.filter(button => button.offsetHeight < 44 || button.offsetWidth < 44).length);
    assert.equal(smallTargets, 0);
    await language.tap();
    const cards = page.locator('.work:visible');
    const views = page.locator('[data-filters] button');
    const more = page.locator('[data-more]');
    const allIds = Object.keys(projectLookup);
    const urls = await page.locator('[data-shelf] a').evaluateAll(links => links.map(a => a.href));
    assert.equal(new Set(urls).size, allIds.length);
    assert.equal(await cards.count(), Math.min(allIds.length, 6));
    await more.tap();
    assert.equal(await cards.count(), allIds.length);
    await page.locator('.cover img').evaluateAll(images => Promise.all(images.map(img => {
      img.loading = 'eager';
      return img.decode();
    })));
    await more.tap();
    for (const view of (await views.all()).slice(1)) {
      await view.tap();
      const category = await view.getAttribute('value');
      const expected = exhibits.filter(item => item.category === category).map(item => 'project-' + item.id);
      assert.deepEqual(await cards.evaluateAll(items => items.map(item => item.id)), expected);
      assert.equal(await more.isHidden(), true);
    }
    await views.nth(2).tap();
    await page.locator('[data-skill-name="Python"]').tap();
    assert.equal(await views.nth(2).getAttribute('aria-pressed'), 'true');
    await page.locator('dialog [href="#project-stock-assistant"]').tap();
    await page.locator('#project-stock-assistant').waitFor();
    await page.reload();
    await page.locator('#project-stock-assistant.work').waitFor();
    assert.equal(await more.getAttribute('aria-expanded'), 'true');
    await page.setViewportSize({ width: 1280, height: 920 });
    await page.goto(urls[0]);
    for (let i = 0; i < urls.length; i++) {
      const next = page.locator('.next-work a').last();
      await next.waitFor();
      assert.equal(page.url(), urls[i]);
      await next.click();
      await page.waitForURL(urls[(i + 1) % urls.length]);
    }
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(baseURL + '/');
    await page.locator('.work').first().waitFor();
    await page.locator('.lab-poster').evaluate(img => img.decode());
    assert.ok(await page.locator('.lab-poster').isVisible());
    assert.ok(await play.isHidden());
    assert.deepEqual(errors, []);
    return 'Motion controls, touch, reduced motion, galleries, filters, skill links, ' +
      urls.length + ' next-project links and static fallback passed.';
  } finally {
    await context.close();
  }
}
