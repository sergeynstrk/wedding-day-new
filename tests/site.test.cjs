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

test('cover dance respects reduced motion and pauses off screen', async t => {
  const page = await openPage(t, { reducedMotion: 'reduce' });
  await page.goto(baseUrl + '/#invitation');
  const sticker = page.locator('.couple-photo-inner img');
  const dance = page.locator('.couple-photo-inner canvas');
  await sticker.evaluate(img => img.decode());
  assert.equal(await dance.count(), 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await dance.waitFor();
  const moving = await dance.evaluate(async canvas => {
    const before = canvas.toDataURL();
    await new Promise(resolve => setTimeout(resolve, 180));
    return before !== canvas.toDataURL();
  });
  assert.ok(moving);
  await scrollToSection(page, '#rsvp');
  await dance.waitFor({ state: 'detached' });
  await scrollToSection(page, '#invitation');
  await dance.waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await dance.waitFor({ state: 'detached' });
  assert.equal(await sticker.evaluate(img => getComputedStyle(img).opacity), '1');
});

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
    assert.equal(await page.locator('#rsvpStepLabel').innerText(), 'Шаг 1 из 2');
    await page.locator('#rsvpNextBtn').click();
    assert.equal(await page.locator('#rsvpStepLabel').innerText(), 'Шаг 2 из 2');
    await page.locator('#rsvpSubmitBtn').click();
    await page.getByText(expectedTitle, { exact: true }).waitFor();
    assert.equal(await page.locator('#guestFarewell').isVisible(), false);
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

test('fast scrolling skips offscreen scenes and keeps replay available', async t => {
  const page = await openPage(t, { ...devices['iPhone 13'], viewport: { width: 320, height: 568 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(baseUrl + '/#timing');
  await page.evaluate(() => document.fonts.ready);
  const walker = page.locator('#weddingCoupleWalker');
  const icons = page.locator('.sm-timing__item .timing-icon-cutout');
  await icons.nth(4).evaluate(icon => icon.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.locator('[data-timing-scene="5"]').waitFor();
  assert.equal(await page.locator('.timing-replay').first().isEnabled(), true);
  assert.equal(await walker.evaluate(el => el.offsetWidth), 68);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.locator('[data-action="wind"]').waitFor();
  await page.locator('.timing-replay').nth(4).click();
  await page.locator('[data-timing-scene="5"]').waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[data-timing-scene]').waitFor({ state: 'detached' });
  assert.equal(await walker.evaluate(el => el.classList.contains('is-performing')), false);
  assert.deepEqual(errors, []);
});

test('car responds to three taps and the couple reacts without interrupting replay', async t => {
  const page = await openPage(t, devices['iPhone 13']);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(baseUrl + '/#venue');
  await page.evaluate(() => document.fonts.ready);
  const car = page.locator('#venueRouteCar');
  await car.waitFor({ state: 'visible' });
  await car.tap();
  assert.equal(await page.locator('#carLove').getAttribute('opacity'), '0');
  await car.tap();
  await car.tap();
  await page.waitForFunction(() => Number(document.querySelector('#carLove').getAttribute('opacity')) > 0);
  await page.locator('.sm-timing__item .timing-icon-cutout').first()
    .evaluate(icon => icon.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const walker = page.locator('#weddingCoupleWalker');
  await page.locator('[data-action="registration"]').waitFor({ timeout: 10000 });
  await walker.tap();
  await page.waitForFunction(() => ['wave', 'hug', 'blow'].includes(
    document.querySelector('#weddingCoupleWalker').dataset.action));
  await page.locator('[data-action="ring"]').waitFor();
  await page.locator('[data-action="kiss"]').waitFor();
  await page.locator('.timing-replay').first().tap();
  await page.locator('[data-action="registration"]').waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.querySelector('#weddingCoupleWalker').disabled);
  assert.equal(await car.isDisabled(), true);
  assert.deepEqual(errors, []);
});

test('a confirmed positive RSVP shows the couple and their farewell card', async t => {
  const page = await openPage(t, devices['iPhone 13']);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://script.google.com/**', route => route.fulfill({
    headers: { 'access-control-allow-origin': '*' }, json: { status: 'success' }
  }));
  await page.goto(baseUrl + '/#rsvp');
  await scrollToSection(page, '#rsvp');
  await page.locator('#guestName').fill('Тест');
  await page.locator('.guest-guide[data-response="look"]').waitFor();
  await page.locator('#rsvpNextBtn').click();
  await page.locator('.guest-guide[data-response="joy"]').waitFor();
  await page.locator('#rsvpNextBtn').click();
  for (const song of await page.locator('.rsvp-song-input').all()) await song.fill('Песня');
  await page.locator('#rsvpNextBtn').click();
  await page.locator('#rsvpSubmitBtn').click();
  await page.locator('#guestFarewell').getByText('До встречи!').waitFor();
  assert.equal(await page.locator('#guestFarewell .bride-head').count(), 1);
  await page.locator('#successModal').evaluate(dialog => dialog.close());
  assert.deepEqual(errors, []);
});

test('route keeps one tire trail and returns the couple to the car before reversing', async t => {
  const page = await openPage(t, devices['iPhone 13']);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(baseUrl + '/#venue');
  await page.evaluate(() => document.fonts.ready);
  const [start, end] = await page.evaluate(() => ['secondary', 'main'].map((location, i) => {
    const box = document.querySelector('.venue-location-' + location + ' .venue-illustration').getBoundingClientRect();
    return scrollY + box.top + box.height / 2 - innerHeight * (i ? .56 : .42);
  }));
  const scroll = y => page.evaluate(top => scrollTo({ top, behavior: 'instant' }), y);
  await scroll((start + end) / 2);
  await page.waitForFunction(() => document.querySelectorAll('#venueTireTrail > :not([visibility])').length > 30);
  assert.equal(await page.locator('#venueTireTrail').count(), 1);
  assert.equal(await page.locator('#venueSkids, #venueCarSmoke').count(), 0);
  await scroll(end + 15);
  const walker = page.locator('#weddingCoupleWalker');
  await walker.waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.querySelector('#carPassengers').lastElementChild.style.opacity === '0'
    && document.querySelector('#carExitDoors').getAttribute('visibility') === 'hidden');
  const parkedProps = page.locator('#weddingCoupleWalker .couple-effects, #weddingCoupleWalker .couple-props');
  assert.equal(await parkedProps.count(), 0);
  assert.equal(await page.locator('#coupleFootTrail > *').count(), 0);
  await scroll(end - 3);
  assert.equal(await walker.isVisible(), true);
  await scroll(end - 80);
  await page.locator('#carExitDoors[visibility="visible"]').waitFor({ state: 'attached' });
  await walker.waitFor({ state: 'hidden' });
  assert.equal(await parkedProps.count(), 0);
  assert.equal(await page.locator('#coupleFootTrail > *').count(), 0);
  await page.waitForFunction(() => document.querySelector('#carPassengers').firstElementChild.style.opacity === '1');
  assert.deepEqual(errors, []);
});

test('all six scenes release their props on returning to the car', async t => {
  const page = await openPage(t, devices['iPhone 13']);
  // Drive the scene clock independently of scrolling, including interrupted gestures.
  await page.route('**/venue-route.js*', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.goto(baseUrl + '/#timing');
  const results = await page.evaluate(() => {
    const walker = document.getElementById('weddingCoupleWalker');
    const items = Array.from(document.querySelectorAll('.sm-timing__item'));
    const completed = [];
    const rig = window.initTimingScenes(walker, items, index => completed.push(index));
    const actions = new Set();
    const props = () => walker.querySelectorAll('.couple-effects, .couple-props').length;
    const leftovers = [];
    for (let index = 0; index < 6; index++) {
      rig.reset();
      const stop = { index, side: index % 2 ? -1 : 1 };
      for (let ms = 0; ms < 10000; ms += 80) {
        rig.draw(ms, stop, true, 0, true, true);
        if (walker.dataset.action) actions.add(walker.dataset.action);
        if (/NaN|Infinity/.test(walker.innerHTML)) throw new Error('Invalid geometry in scene ' + index);
        if (!rig.isPlaying()) break;
      }
      rig.dismount(.5);
      leftovers.push(props());
    }
    rig.reset();
    return { actions: [...actions], completed, leftovers, reset: props() };
  });
  assert.deepEqual(results.completed, [0,1,2,3,4,5]);
  assert.deepEqual(results.actions, [
    'registration','ring','proposal','kiss','toast','toss','dinner','dance',
    'cake','cream','sparklers','wind','finale','wave','depart'
  ]);
  assert.deepEqual(results.leftovers, [0,0,0,0,0,0]);
  assert.equal(results.reset, 0);
});

test('invitation fits phone, tablet and desktop widths after images load', async t => {
  const page = await openPage(t, { reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('wedding_envelope_opened_v1', '1'));
  await page.goto(baseUrl);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.venue-illustration img')].map(img => {
      img.loading = 'eager';
      return img.decode();
    }));
  });
  for (const width of [320, 375, 390, 768, 781, 800, 1024, 1199, 1200, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    await scrollToSection(page, '#venue');
    await page.waitForFunction(() => document.querySelector('#venueRouteTrack').getTotalLength() > 0);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const metrics = await page.evaluate(() => {
      const ticket = document.querySelector('.story-ticket');
      const photo = document.querySelector('.photo-slot-card');
      const address = document.querySelector('#venueAddressMuravyov').firstChild;
      const house = document.createRange();
      house.selectNodeContents(address);
      house.setStart(address, address.textContent.lastIndexOf(',') + 2);
      const copy = document.querySelectorAll(
        '.story-ticket-text, .venue-address-text, .faq-scrap-text, .guest-chat-text, .dress-panel-lead, .choice-box'
      );
      return {
        width: document.body.scrollWidth,
        copy: ticket.querySelector('.story-ticket-text').offsetWidth,
        bodySize: Math.min(...Array.from(copy, el => parseFloat(getComputedStyle(el).fontSize))),
        houseLines: house.getClientRects().length,
        dressHeading: document.querySelector('#dresscode h2').offsetHeight,
        clippedColors: Array.from(document.querySelectorAll('.swatch-name'))
          .filter(el => el.scrollWidth > el.closest('.swatch-card').clientWidth)
          .map(el => el.innerText),
        aligned: Math.abs(ticket.getBoundingClientRect().left - photo.getBoundingClientRect().left) < 20
      };
    });
    assert.equal(metrics.width, width, 'page width at ' + width);
    assert.ok(metrics.copy >= 180, 'readable story column at ' + width);
    assert.ok(metrics.bodySize >= 16, 'readable body text at ' + width);
    assert.equal(metrics.houseLines, 1, 'house number fits on one line at ' + width);
    assert.ok(metrics.dressHeading > 0, 'visible dress code heading at ' + width);
    assert.deepEqual(metrics.clippedColors, [], 'color names fit at ' + width);
    if (width > 780) assert.ok(metrics.aligned, 'photo below its story at ' + width);
  }
});
