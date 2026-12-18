import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';

// Load the real helpers without installing an analytics script or making a network request.
const compile = file => stripTypeScriptTypes(fs.readFileSync(file, 'utf8'));
const moduleUrl = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const enquiry = moduleUrl(compile('lib/enquiry.ts'));
const { validateEnquiry } = await import(enquiry);
const { googleTagScript } = await import(moduleUrl(compile('lib/google-tag.ts')));
const analytics = moduleUrl(compile('lib/analytics.ts')
  .replace('./enquiry', enquiry)
  .replace('./site', moduleUrl(compile('lib/site.ts')))
  .replace('@vercel/analytics', moduleUrl('export const track = (...args) => window.vercel.push(args)')));

async function visit(path, storage = new Map()) {
  globalThis.window = {
    location: new URL(path, 'https://isculptures.com.au'),
    google: [], vercel: [], events: [],
    gtag(...args) { this.google.push(args); },
    dispatchEvent(event) { this.events.push(event.detail); },
  };
  globalThis.document = { referrer: 'https://www.google.com/search?q=hidden' };
  globalThis.sessionStorage = {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  };
  // Simulate a new document, retaining only the tab's storage.
  return import(analytics + '#' + crypto.randomUUID());
}

test('the first Google tag configuration strips enquiry prefills and referrer queries, retaining attribution', () => {
  const href = 'https://isculptures.com.au/enquiry?route=design&project=buyer@example.test&gclid=Sample_A&utm_source=google&utm_term=buyer@example.test#private';
  const context = { URL, location: { href }, document: { referrer: 'https://isculptures.com.au/work?name=buyer#private' } };
  context.window = context;
  runInNewContext(googleTagScript('GT-M6JLBKMS'), context);
  assert.equal(context.dataLayer.length, 2);
  const [command, id, params] = Array.from(context.dataLayer[1]);
  assert.equal(command, 'config');
  assert.equal(id, 'GT-M6JLBKMS');
  assert.equal(params.page_location, 'https://isculptures.com.au/enquiry?gclid=Sample_A&utm_source=google');
  assert.equal(params.page_referrer, 'https://isculptures.com.au/work');
  assert.equal(context.location.href, href);
  context.dataLayer = [];
  context.location.href = 'https://isculptures.com.au/pages/wholesale?email=buyer%40example.test&gclid=Sample_B#quote';
  runInNewContext(googleTagScript('GT-M6JLBKMS'), context);
  assert.equal(context.dataLayer[1][2].page_location, 'https://isculptures.com.au/pages/wholesale?gclid=Sample_B#quote');
});

test('campaign tags and click IDs survive internal links and validation without forwarding the landing URL', async () => {
  const storage = new Map();
  const landing = await visit('/pages/wholesale?utm_source=google&utm_medium=cpc&utm_campaign=summer&utm_content=ad-123&utm_term=bulk+prints&utm_id=123&gclid=Sample-1_A.B&email=buyer@example.test', storage);
  const original = landing.enquirySource();
  assert.deepEqual(original, {
    sourcePath: '/pages/wholesale', referrerHost: 'www.google.com',
    campaign: { source: 'google', medium: 'cpc', campaign: 'summer', content: 'ad-123', term: 'bulk prints', id: '123', gclid: 'Sample-1_A.B' },
  });
  const detailed = await visit('/enquiry?route=file&service=wholesale', storage);
  document.referrer = 'https://isculptures.com.au/pages/wholesale';
  assert.deepEqual(detailed.enquirySource(), original);
  const checked = validateEnquiry({
    ...detailed.enquirySource(), submissionId: crypto.randomUUID(), route: 'file', brief: 'Bulk run',
    contact: { name: 'Buyer', email: 'buyer@example.test' }, consent: true,
  });
  assert.deepEqual(checked.data.campaign, original.campaign);
  assert.doesNotMatch(JSON.stringify([...storage]), /buyer|hidden/);
});

test('new tagged visits replace stale attribution even without utm_source', async () => {
  const { enquirySource } = await visit('/?utm_source=previous&gclid=old');
  enquirySource();
  window.location.search = '?gbraid=Sample_A&wbraid=Sample_B&gclid=invalid%40example.test&utm_campaign=family';
  assert.deepEqual(enquirySource().campaign, {
    source: '', medium: '', campaign: 'family', gbraid: 'Sample_A', wbraid: 'Sample_B',
  });
});

test('blocked storage still allows attribution on client navigation', async () => {
  const { enquirySource } = await visit('/pages/bonbonniere-custom?gclid=sample');
  sessionStorage.getItem = sessionStorage.setItem = () => { throw new Error('blocked'); };
  const original = enquirySource();
  window.location = new URL('/enquiry?route=bulk&service=bonbonniere-custom', window.location);
  assert.deepEqual(enquirySource(), original);
});

test('inline and detailed successes publish once per reference with no contact data', async () => {
  const { trackEnquiryConversion } = await visit('/pages/wholesale?utm_campaign=private');
  const first = crypto.randomUUID();
  const second = crypto.randomUUID();
  trackEnquiryConversion(first, 'supply');
  trackEnquiryConversion(first, 'supply');
  window.location = new URL('/enquiry?route=bulk&service=wedding-bonbonniere&project=buyer@example.test', window.location);
  trackEnquiryConversion(second, 'bulk');
  const expected = (id, route, service) => [
    ['event', 'enquiry_submitted', { enquiry_type: route, source_service: service }],
    ['event', 'conversion', {
      send_to: 'AW-16848127291/0_VsCI__nL8dELuK6OE-', transaction_id: id, value: 1, currency: 'AUD',
    }],
  ];
  assert.deepEqual(window.google, [...expected(first, 'supply', 'wholesale'), ...expected(second, 'bulk', 'wedding-bonbonniere')]);
  assert.equal(window.events.length, 2);
  assert.equal(window.vercel.length, 2);
  assert.doesNotMatch(JSON.stringify([window.events, window.vercel]), /buyer|private|user_data/);
});

test('errors, starts and email clicks do not trigger Ads conversions, a phone click triggers only its existing action', async () => {
  const { track } = await visit('/enquiry?service=buyer%40example.test');
  track('enquiry_started', 'bulk');
  track('enquiry_error', 'bulk');
  track('contact_click', 'email');
  track('contact_click', 'phone');
  assert.deepEqual(window.google.map(([, event]) => event), ['enquiry_started', 'enquiry_error', 'contact_click', 'contact_click', 'conversion']);
  assert.deepEqual(window.google.at(-1)[2], {
    send_to: 'AW-16848127291/XmQECJL_nL8dELuK6OE-', value: 1, currency: 'AUD', transport_type: 'beacon',
  });
  assert.doesNotMatch(JSON.stringify(window.google), /buyer|source_service/);
});

test('optional provider failures cannot turn a successful enquiry into an error', async () => {
  const { trackEnquiryConversion } = await visit('/enquiry');
  window.gtag = window.clarity = () => { throw new Error('blocked'); };
  assert.doesNotThrow(() => trackEnquiryConversion(crypto.randomUUID(), 'design'));
  assert.deepEqual(window.events, [{ event: 'enquiry_submitted', enquiry_type: 'design' }]);
});
