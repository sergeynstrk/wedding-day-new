const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');

const baseUrl = process.env.SITE_URL || 'http://127.0.0.1:8000';
let browser;

before(async () => {
  browser = process.env.BROWSER_CDP
    ? await chromium.connectOverCDP(process.env.BROWSER_CDP)
    : await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function openPage(t, options) {
  const page = await browser.newPage(options);
  t.after(() => page.close());
  page.setDefaultTimeout(6000);
  return page;
}

async function scrollToSection(page, selector) {
  await page.locator(selector).evaluate(element => {
    element.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
}

test('mobile route idles near RSVP and moves again after scrolling back', async t => {
  const page = await openPage(t, devices['iPhone 13']);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(baseUrl);
  await page.locator('#waxSealBtn').click();
  await page.locator('#envelopeScreen').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#venueRouteTrack').getAttribute('d'), '');

  await scrollToSection(page, '#rsvp');
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.routeWrites = 0;
    const observer = new MutationObserver(records => { window.routeWrites += records.length; });
    for (const id of ['venueRouteLayer', 'weddingCoupleWalker']) {
      observer.observe(document.getElementById(id), { attributes: true, subtree: true });
    }
    window.scrollBy({ top: 120, behavior: 'instant' });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  assert.equal(await page.evaluate(() => window.routeWrites), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

  await scrollToSection(page, '#timing');
  await page.waitForFunction(() => window.routeWrites > 0);
  await scrollToSection(page, '#venue');
  const car = page.locator('#venueRouteCar');
  await car.waitFor({ state: 'visible' });
  assert.notEqual(await car.evaluate(element => element.style.transform), '');
  await page.locator('#storyStepControls [data-step="1"]').click();
  assert.equal(await page.locator('#storyStepControls .gallery-count').textContent(), '2 из 4');
  assert.deepEqual(errors, []);
});

test('RSVP reuses an unconfirmed request after reload and gives edited answers a new ID', async t => {
  const page = await openPage(t, { ...devices['iPhone 13'], reducedMotion: 'reduce' });
  const payloads = [];
  await page.route('https://script.google.com/**', async route => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({
      status: payloads.length === 1 ? 503 : 200,
      headers: { 'access-control-allow-origin': '*' },
      json: { ok: payloads.length !== 1 }
    });
  });

  async function send(expectedTitle) {
    await scrollToSection(page, '#rsvp');
    await page.locator('#rsvpNextBtn').click();
    await page.locator('#rsvpSubmitBtn').click();
    await page.getByText(expectedTitle, { exact: true }).waitFor();
    await page.locator('#successModal').evaluate(dialog => dialog.close());
  }

  await page.goto(baseUrl + '/#rsvp');
  await scrollToSection(page, '#rsvp');
  const name = page.locator('#guestName');
  await name.fill('Проверка RSVP');
  await page.locator('input[name="attendance"][value="no"]').evaluate(input => input.click());
  await send('ДОСТАВКА НЕ ПОДТВЕРЖДЕНА');
  await page.reload();
  assert.equal(await name.inputValue(), 'Проверка RSVP');
  await send('ОТВЕТ ОТПРАВЛЕН!');
  assert.match(payloads[0].requestId, /^[0-9a-f]{32}$/);
  assert.deepEqual(payloads[1], payloads[0]);

  await page.reload();
  await scrollToSection(page, '#rsvp');
  await name.fill('Изменённый ответ');
  await send('ОТВЕТ ОТПРАВЛЕН!');
  assert.notEqual(payloads[2].requestId, payloads[1].requestId);
});
