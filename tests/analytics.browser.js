// Serve the repository locally, then call runAnalyticsChecks(browser, baseURL)
// with an isolated Playwright Browser. Umami is stubbed; nothing leaves the machine.
import assert from 'node:assert/strict';

const STUB = `window.umami = { track: (name, data) => {
  const sent = JSON.parse(localStorage.getItem('sent') || '[]');
  sent.push({ name, ...data });
  localStorage.setItem('sent', JSON.stringify(sent));
} };`;

export async function runAnalyticsChecks(browser, baseURL, { websiteId = 'test-id' } = {}) {
  const context = await browser.newContext({ locale: 'zh-TW', viewport: { width: 1280, height: 900 } });
  let loads = 0;
  await context.route('**/*', async route => {
    const url = route.request().url();
    if (url === 'https://cloud.umami.is/script.js') {
      loads += 1;
      return route.fulfill({ contentType: 'text/javascript', body: STUB });
    }
    if (url.includes('components/analytics.js')) {
      const response = await route.fetch();
      const body = (await response.text()).replace(/WEBSITE_ID = '[^']*'/, `WEBSITE_ID = '${websiteId}'`);
      return route.fulfill({ response, body });
    }
    return url.startsWith(baseURL) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  const sent = () => page.evaluate(() => JSON.parse(localStorage.getItem('sent') || '[]'));

  await page.goto(`${baseURL}/`);
  if (!websiteId) {
    await page.waitForTimeout(500);
    assert.equal(loads, 0, 'Nothing loads without a website ID');
    return context.close();
  }

  await page.waitForTimeout(2200);
  await page.locator('#expertise').evaluate(element => element.scrollIntoView({ behavior: 'instant' }));
  await page.waitForTimeout(2200);
  await page.evaluate(() => {
    document.addEventListener('click', event => event.preventDefault());
    document.querySelector('.contact-links a[href^="mailto:"]').click();
    document.querySelector('a[href$=".pdf"]').click();
    document.querySelector('a[href*="projects/"]').click();
  });
  await page.goto(`${baseURL}/projects/project.html?id=mijing&v=1`);
  await page.waitForTimeout(1500);
  await page.goto(`${baseURL}/projects/two-dices.html`);
  await page.waitForTimeout(1500);
  await page.goto(`${baseURL}/projects/nebula.html`);

  const events = await sent();
  const clicks = events.filter(event => event.name === 'link-click').map(event => event.to);
  assert.deepEqual(clicks, ['email', '/assets/documents/yang-chi-hung-cv.pdf'], 'Tracked pages are not link clicks');
  const pageTimes = events.filter(event => event.name === 'page-time').map(event => event.seconds);
  assert.equal(pageTimes.length, 3, 'One page time per page left');
  assert.ok(pageTimes[0] >= 4 && pageTimes[0] <= 7, `Unexpected home time ${pageTimes[0]}`);
  const sections = events.filter(event => event.name === 'section-time').map(event => event.section);
  for (const name of ['/ › Intro', '/ › Core disciplines', '/projects/mijing › Intro', '/projects/two-dices › hardware']) {
    assert.ok(sections.includes(name), `Missing section ${name} in ${sections}`);
  }

  // A hidden or idle page stops counting.
  await page.evaluate(() => localStorage.removeItem('sent'));
  await page.clock.install();
  await page.goto(`${baseURL}/`);
  await page.clock.runFor(200_000);
  await page.goto(`${baseURL}/projects/nebula.html`);
  const idle = (await sent()).filter(event => event.name === 'page-time').at(-1).seconds;
  assert.ok(idle >= 58 && idle <= 62, `Idle time was counted: ${idle}`);

  await page.goto(`${baseURL}/?analytics=off`);
  assert.equal(await page.evaluate(() => localStorage.getItem('umami.disabled')), '1');
  await page.goto(`${baseURL}/?analytics=on`);
  assert.equal(await page.evaluate(() => localStorage.getItem('umami.disabled')), null);
  assert.deepEqual(errors, []);
  await context.close();
}
