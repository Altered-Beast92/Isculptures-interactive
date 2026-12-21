// Run after the static build with Playwright and Chromium available. Nothing leaves the browser.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';
import { statSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const output = resolve('out');
const origin = 'https://studio.test';
const services = {
  wholesale: 'supply', 'ongoing-supply': 'supply', 'events-custom-gifts': 'supply',
  'trophies-awards': 'supply', 'wedding-bonbonniere': 'bulk', 'bonbonniere-custom': 'bulk',
};
const sizes = [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [1440, 900]];
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });

async function check(service, route, detailed, [width, height]) {
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: width < 1000, hasTouch: width < 1000,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  page.setDefaultTimeout(6000);
  const posts = [], errors = [], tickets = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.dataLayer = [];
    window.gtag = (...args) => window.dataLayer.push(args);
    document.addEventListener('click', event => {
      if (event.target.closest('a[href^="tel:"]')) event.preventDefault();
    });
  });
  // Fulfil every request from fixtures or the local export. Block external trackers even
  // if the build contains production tags, and never forward a lead to a configured worker.
  await page.context().route('**/*', async intercepted => {
    const request = intercepted.request();
    const url = new URL(request.url());
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' };
    if (url.hostname === 'challenges.cloudflare.com' && url.pathname.endsWith('/api.js')) {
      return intercepted.fulfill({ contentType: 'application/javascript', body: `
        window.turnstile = {
          render(element, options) { options.callback('mock-token'); return 'mock-widget' },
          remove() {}
        };
      ` });
    }
    if (url.pathname.endsWith('/api/enquiry/ticket')) {
      if (request.method() === 'POST') tickets.push(request.postDataJSON().submissionId);
      return intercepted.fulfill({ headers, json: { ticket: 'test-ticket', expires: String(Math.floor(Date.now() / 1000) + 2700) } });
    }
    if (url.pathname.endsWith('/api/enquiry')) {
      if (request.method() !== 'POST') return intercepted.fulfill({ headers, json: { available: true, uploads: false, turnstileSiteKey: 'mock' } });
      const body = request.postDataJSON();
      posts.push(body);
      if (posts.length === 1) return intercepted.fulfill({ headers, status: 502, json: { ok: false, error: 'Test failure' } });
      return intercepted.fulfill({ headers, json: { ok: true, id: body.submissionId } });
    }
    if (url.origin !== origin || request.method() !== 'GET' || url.pathname.startsWith('/_vercel/')) return intercepted.abort();
    const file = resolve(output, '.' + url.pathname + (extname(url.pathname) ? '' : '.html'));
    if (!file.startsWith(output + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return intercepted.abort();
    return intercepted.fulfill({ path: file });
  });
  const events = name => page.evaluate(key => window.dataLayer.filter(args => args[0] === 'event' && args[1] === key).map(args => args[2]), name);
  const field = name => page.locator('#project-enquiry-form [name="' + name + '"]');
  const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow');
  const sticky = page.locator('.mobile-cta');
  const activate = link => width < 1000 ? link.tap() : link.click();
  const call = async link => {
    assert.equal(await link.getAttribute('href'), 'tel:+61437383684');
    const before = (await events('conversion')).length;
    await activate(link);
    assert.deepEqual((await events('conversion')).slice(before).map(event => event.send_to),
      ['AW-16848127291/XmQECJL_nL8dELuK6OE-'], 'Expected one phone conversion for ' + link);
  };
  const openQuote = async link => {
    const beforeQuote = await events('conversion');
    await activate(link);
    await page.waitForURL('**#quote');
    await page.waitForFunction(() => {
      const heading = document.querySelector('#service-quote-title').getBoundingClientRect();
      return heading.top >= document.querySelector('.studio-header').getBoundingClientRect().bottom && heading.bottom <= innerHeight;
    });
    await sticky.waitFor({ state: 'hidden' });
    assert.deepEqual(await events('conversion'), beforeQuote, 'Opening the form counted as a conversion');
  };
  const path = '/pages/' + service;
  try {
    const verified = page.waitForResponse(response => response.url().endsWith('/api/enquiry/ticket') && response.request().method() === 'POST');
    await page.goto(origin + path + '?utm_source=google&utm_medium=cpc&utm_campaign=studio-test&gclid=mock-click');
    await page.waitForFunction(() => sessionStorage.getItem('isculptures-attribution'));
    await page.evaluate(() => document.fonts.ready);
    if (process.env.VERCEL_ENV === 'production') {
      const configs = await page.evaluate(() => window.dataLayer.filter(args => args[0] === 'config').map(args => args[1]));
      assert.deepEqual(configs, ['GT-M6JLBKMS'], 'Expected the production Google tag to be configured once');
    }
    const hero = page.locator('main header a[href="#quote"]');
    const phone = page.locator('main header a[href^="tel:"]');
    assert.equal((await events('conversion')).length, 0, 'Page load counted as a conversion');
    assert.match(await hero.innerText(), /Get a free mockup and quote/);
    if (service === 'wholesale') {
      assert.ok(await page.locator('main a[href="#range"]').filter({ hasText: 'View range' }).isVisible());
      assert.ok(await page.locator('#range').isVisible());
    }
    if (!detailed) {
      for (const [w, h] of [...sizes, [360, 800]]) {
        await page.setViewportSize({ width: w, height: h });
        await fits();
        const header = await page.locator('.studio-header').boundingBox();
        for (const action of [hero, phone]) {
          const box = await action.boundingBox();
          assert.ok(box && box.x >= 0 && box.x + box.width <= w && box.y >= header.y + header.height &&
            box.y + box.height <= h && box.height >= 44 && box.width >= 44,
            'Action too small or outside first screen at ' + w + ': ' + action);
        }
      }
      // Exercise the in-page links and the bar between quote actions at 360×800.
      await sticky.waitFor({ state: 'hidden' });
      await call(phone);
      if (service === 'wholesale') {
        await activate(page.locator('main a[href="#range"]'));
        await page.waitForURL('**#range');
      }
      const gallery = page.locator('#range a img, .example-grid img');
      const count = await gallery.count();
      if (service === 'wholesale' || service === 'bonbonniere-custom') assert.ok(count > 0);
      for (const image of await gallery.all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(node => node.decode());
        assert.ok(await image.evaluate(node => node.clientHeight > 0 && node.naturalWidth > 0));
      }
      await call(page.locator('#quote a[href^="tel:"]'));
      await call(page.locator('main section:not(#quote) a[href^="tel:"]'));
      await call(page.locator('footer a[href^="tel:"]'));
      await page.locator('#service-process-title, #service-work-title, #service-faq-title').first().evaluate(node => node.scrollIntoView());
      await sticky.waitFor({ state: 'visible' });
      await fits();
      await call(sticky.locator('a[href^="tel:"]'));
      await openQuote(sticky.locator('a[href="#quote"]'));
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.setViewportSize({ width, height });
    }
    await fits();
    await page.locator('main header img').evaluate(image => image.decode());
    await sticky.waitFor({ state: 'hidden' });
    await call(page.locator('.studio-phone'));
    await openQuote(hero);
    assert.equal(await field('route').inputValue(), route);
    if (service === 'wholesale') {
      const planner = page.locator('#budget');
      const first = planner.getByLabel('First quantity');
      const second = planner.getByLabel('Second quantity');
      const apply = planner.getByRole('button', { name: /Use quantities/ });
      await planner.getByLabel('Print budget').fill('1234.56');
      await first.fill('9');
      assert.ok(await apply.isDisabled());
      await first.fill('30');
      await second.fill('30');
      assert.ok(await apply.isDisabled());
      await second.fill('75');
      assert.deepEqual(await planner.locator('output span').allTextContents(), ['AU$41.15 each for 30', 'AU$16.46 each for 75']);
      await field('quantity').fill('45');
      await apply.click();
      await planner.getByText('Cancel', { exact: true }).click();
      assert.equal(await field('quantity').inputValue(), '45');
      await apply.click();
      await planner.getByText('Replace quantities', { exact: true }).click();
      assert.equal(await field('quantity').inputValue(), '30');
      assert.equal(await field('compareQuantity').inputValue(), '75');
      assert.equal(posts.length, 0);
      await fits();
    }
    const prompt = await field('brief').getAttribute('placeholder');
    const brief = 'Example private gift project';
    await verified;
    await page.locator('.challenge-panel').waitFor({ state: 'hidden' });
    if (detailed) {
      await field('brief').fill(brief);
      await page.locator('#quote a[href^="/enquiry?"]').click();
      await page.waitForURL(origin + '/enquiry?route=' + route + '&service=' + service);
      const title = route === 'supply' ? 'Business & repeat orders' : 'Event favours & gifts';
      await page.getByRole('heading', { name: title, exact: true }).waitFor();
      assert.equal(await field('brief').inputValue(), brief, 'Lost the quick quote on navigation');
      assert.equal(await field('brief').getAttribute('placeholder'), prompt);
      for (const category of ['I have a file or reference', title]) {
        await page.locator('.change-category').click();
        await page.locator('.route-tab').filter({ hasText: category }).click();
        assert.equal(await field('brief').inputValue(), brief);
      }
      await field('brief').clear();
      await fits();
    }
    assert.equal(await field('route').inputValue(), route);
    assert.deepEqual(await page.locator('form [required]').evaluateAll(fields => fields.map(f => f.name).sort()), ['brief', 'email', 'name']);
    const send = page.locator('form button[type="submit"]');
    await send.click();
    await page.locator('[name="brief"]:focus').waitFor();
    await sticky.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.field-error:visible').count(), 3);
    assert.equal(posts.length, 0);
    await field('brief').fill(brief);
    await field('name').fill('Test Customer');
    await field('email').fill('invalid');
    await send.click();
    await page.locator('[name="email"]:focus').waitFor();
    assert.equal(posts.length, 0);
    await field('email').fill('private@example.test');
    await send.click();
    await page.getByText('Test failure', { exact: false }).waitFor();
    assert.equal((await events('enquiry_submitted')).length, 0);
    assert.equal((await events('conversion')).filter(event => event.transaction_id).length, 0);
    await send.click();
    await page.locator('.enquiry-success').waitFor();
    await fits();
    assert.equal(posts.length, 2);
    const payload = posts[1];
    assert.equal(payload.submissionId, posts[0].submissionId);
    assert.deepEqual(tickets, [payload.submissionId], 'Expected one verification for the same enquiry');
    assert.equal(payload.ticket, 'test-ticket');
    if (service === 'wholesale') {
      assert.equal(Number(payload.quantity), 30);
      assert.match(payload.notes, /batch of 75 pieces/);
      assert.ok(!JSON.stringify(payload).includes('1234.56'), 'Private budget sent to worker');
    }
    assert.equal(payload.route, route);
    assert.equal(payload.sourcePath, path);
    assert.equal(payload.campaign.source, 'google');
    assert.equal(payload.campaign.medium, 'cpc');
    assert.equal(payload.campaign.campaign, 'studio-test');
    assert.equal(payload.campaign.gclid, 'mock-click');
    assert.deepEqual(payload.attachments, []);
    assert.deepEqual(await events('enquiry_submitted'), [{ source_service: service, enquiry_type: route }]);
    const conversions = (await events('conversion')).filter(event => event.transaction_id);
    assert.equal(conversions.length, 1);
    assert.equal(conversions[0].transaction_id, payload.submissionId);
    assert.equal(conversions[0].send_to, 'AW-16848127291/0_VsCI__nL8dELuK6OE-');
    const log = await page.evaluate(() => JSON.stringify(window.dataLayer));
    assert.doesNotMatch(log, /user_data|private@example|Test Customer|private gift project/);
    assert.deepEqual(errors, []);
    console.log('Passed', service, detailed ? 'detailed' : 'inline', width);
  } catch (error) {
    console.error(service, detailed ? 'detailed' : 'inline', width, page.url(), errors);
    throw error;
  } finally {
    await page.close();
  }
}

try {
  for (const [index, [service, route]] of Object.entries(services).entries()) {
    await Promise.all([check(service, route, false, sizes[index]), check(service, route, true, sizes[(index + 2) % sizes.length])]);
  }
} finally {
  await browser.close();
}
