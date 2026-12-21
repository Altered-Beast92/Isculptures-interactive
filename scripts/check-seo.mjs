import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

// Inspect the exported HTML, not just the source metadata objects. This catches
// Next.js metadata inheritance, broken static links and missing export assets.
const root = path.resolve('out');
const origin = 'https://isculptures.com.au';
const read = file => fs.readFileSync(file, 'utf8');
const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'");
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, decode(value)]));
const hrefs = markup => new Set([...markup.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attrs(tag).href).filter(Boolean));
const quoteRoutes = {
  '/pages/wholesale': 'supply',
  '/pages/ongoing-supply': 'supply',
  '/pages/custom-toy-making': 'design',
  '/pages/trophies-awards': 'supply',
  '/pages/events-custom-gifts': 'supply',
  '/pages/wedding-bonbonniere': 'bulk',
  '/pages/bonbonniere-custom': 'bulk',
};
const quoteServices = Object.keys(quoteRoutes);
const htmlPath = pathname => path.join(root, pathname === '/' ? 'index.html' : pathname.replace(/^\//, '') + '.html');
const sitemap = read(path.join(root, 'sitemap.xml'));
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => decode(url));
assert.ok(urls.length > 0, 'Sitemap must contain pages');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => block);
assert.equal(entries.length, urls.length, 'Sitemap entry count mismatch');
for (const entry of entries) assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}/, `Sitemap entry has no lastmod: ${entry.match(/<loc>(.*?)<\/loc>/)?.[1]}`);
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URL');
for (const file of fs.readdirSync(root, { recursive: true }).filter(file => file.endsWith('.html'))) {
  const relative = file.replaceAll('\\', '/');
  if (['404.html', '_not-found.html'].includes(relative)) continue;
  const pathname = relative === 'index.html' ? '/' : '/' + relative.slice(0, -5);
  assert.ok(urls.includes(origin + pathname), `Exported page missing from sitemap: ${pathname}`);
}
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
let indexable;
let breadcrumbCount = 0;
let serviceCount = 0;
let productCount = 0;
for (const url of urls) {
  const location = new URL(url);
  assert.equal(location.origin, origin, `Wrong sitemap origin: ${url}`);
  assert.equal(location.search + location.hash, '', `Non-canonical sitemap URL: ${url}`);
  const html = read(htmlPath(location.pathname));
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const meta = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attrs(tag));
  const field = key => meta.find(item => item.name === key || item.property === key)?.content;
  const title = decode(html.match(/<title>(.*?)<\/title>/s)?.[1] || '');
  const description = field('description');
  assert.ok(title && title.includes('Impeccable Sculptures'), `Missing branded title: ${url}`);
  assert.ok(description, `Missing description: ${url}`);
  assert.ok(!titles.has(title), `Duplicate title: ${url}`);
  assert.ok(!descriptions.has(description), `Duplicate description: ${url}`);
  titles.add(title); descriptions.add(description);
  const canonicals = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attrs(tag)).filter(item => item.rel === 'canonical');
  assert.equal(canonicals.length, 1, `Expected one canonical: ${url}`);
  assert.equal(new URL(canonicals[0].href).href, url, `Canonical mismatch: ${url}`);
  assert.equal(new URL(field('og:url')).href, url, `Open Graph URL mismatch: ${url}`);
  assert.equal(field('og:title'), title, `Open Graph title mismatch: ${url}`);
  assert.equal(field('twitter:title'), title, `X title mismatch: ${url}`);
  assert.equal(field('og:description'), description, `Open Graph description mismatch: ${url}`);
  assert.equal(field('twitter:description'), description, `X description mismatch: ${url}`);
  assert.equal([...visible.matchAll(/<h1\b/g)].length, 1, `Expected one H1: ${url}`);
  assert.ok(field('robots'), `Missing indexing policy: ${url}`);
  const pageIndexable = !field('robots').includes('noindex');
  indexable ??= pageIndexable;
  assert.equal(pageIndexable, indexable, `Inconsistent indexing policy: ${url}`);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, json]) => [JSON.parse(json)].flat());
  const business = schemas.find(schema => schema['@type'] === 'LocalBusiness' && schema.address);
  assert.ok(business, `Missing business: ${url}`);
  assert.equal(business['@id'], origin + '/#organisation', `Business identity must be stable: ${url}`);
  assert.ok(business.address.addressLocality && business.address.addressRegion, `Business needs a locality: ${url}`);
  assert.ok(!business.address.streetAddress, `Service-area listing must not publish a street address: ${url}`);
  assert.ok(business.areaServed?.length, `Business needs a service area: ${url}`);
  // Reviews are only ever marked up where a visitor can read them on the same page.
  for (const node of schemas.filter(schema => schema.review || schema.aggregateRating)) {
    // A rating belongs either to the business as a whole or to one product, never floating free.
    assert.ok(node['@id'] === origin + '/#organisation' || node['@type'] === 'Product', `Ratings must attach to the business or a product: ${url}`);
    for (const review of node.review || []) {
      assert.ok(visible.includes(review.reviewBody.slice(0, 40).replace(/&/g, '&amp;')), `Marked-up review is not visible: ${url}`);
      assert.ok(review.author?.name && review.publisher?.name, `Review needs an author and a source: ${url}`);
    }
    if (node.aggregateRating) assert.ok(node.aggregateRating.reviewCount > 0 && node.aggregateRating.ratingValue <= 5, `Bad rating: ${url}`);
  }
  // Google reads every Product node as a product snippet, nested ones included, and one with
  // no offer, review or rating is invalid. The catalogue once listed 24 bare Products this way.
  const nodes = value => value && typeof value === 'object' ? [value, ...Object.values(value).flatMap(nodes)] : [];
  for (const node of schemas.flatMap(nodes).filter(node => node['@type'] === 'Product')) {
    assert.ok(node.offers || node.review || node.aggregateRating, `Product needs an offer, review or rating: ${url}`);
  }
  const crumbs = schemas.find(schema => schema['@type'] === 'BreadcrumbList');
  if (/^\/(work|guides)\//.test(location.pathname) || location.pathname.startsWith('/pages/')) {
    assert.ok(crumbs, `Missing breadcrumbs: ${url}`);
    assert.equal(crumbs.itemListElement.at(-1).item, url);
    crumbs.itemListElement.forEach((item, i) => {
      assert.equal(item.position, i + 1);
      assert.ok(urls.includes(item.item), `Broken breadcrumb: ${item.item}`);
    });
    breadcrumbCount++;
  }
  const header = visible.match(/<header\b[^>]*>(.*?)<\/header>/s)?.[1] ?? '';
  const menu = hrefs(header);
  const footer = hrefs(visible.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1] ?? '');
  const showProducts = !quoteServices.includes(location.pathname) || location.pathname === '/pages/bonbonniere-custom';
  assert.equal(menu.has('/products'), showProducts, `Unexpected catalogue link visibility in header: ${url}`);
  assert.equal(footer.has('/products'), showProducts, `Unexpected catalogue link visibility in footer: ${url}`);
  assert.ok(!menu.has('/pages/industrial'), `Industrial page listed in navigation: ${url}`);
  if (location.pathname === '/pages/industrial') {
    assert.ok(schemas.some(schema => schema['@type'] === 'WebPage' && schema.url === url), 'Missing industrial enquiry page');
    assert.ok(!schemas.some(schema => schema['@type'] === 'Service'), 'Keep industrial enquiries separate from the service index');
    const main = visible.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? '';
    const destinations = hrefs(main);
    // Only the shared footer's studio profiles should take visitors off site.
    const profileHosts = new Set(['share.google', 'www.instagram.com', 'www.facebook.com', 'www.etsy.com']);
    for (const href of hrefs(visible)) {
      const target = new URL(href, url);
      if (target.origin === origin || ['mailto:', 'tel:'].includes(target.protocol)) continue;
      assert.ok(footer.has(href) && !destinations.has(href) && profileHosts.has(target.hostname), `Off-site industrial link: ${href}`);
    }
    assert.ok(destinations.has('#quote') || destinations.has('/enquiry?route=file&service=industrial'), 'Missing industrial enquiry link');
    const quote = main.match(/<section\b[^>]*id="quote"[^>]*>(.*?)<\/section>/s)?.[1] ?? '';
    assert.match(quote, /<form\b[^>]*id="project-enquiry-form"/, 'Missing inline industrial quote form');
  } else if (location.pathname.startsWith('/pages/') && location.pathname !== '/pages/about') {
    const service = schemas.find(schema => schema['@type'] === 'Service' && schema.url === url);
    assert.ok(service, `Missing service schema: ${url}`);
    if (quoteServices.includes(location.pathname) || visible.includes('id="quote"')) {
      const route = quoteRoutes[location.pathname];
      const quote = visible.match(/<section\b[^>]*id="quote"[^>]*>(.*?)<\/section>/s)?.[1] ?? '';
      assert.match(quote, /<form\b[^>]*id="project-enquiry-form"/, `Missing inline quote: ${url}`);
      const inputs = [...quote.matchAll(/<input\b[^>]*>/g)].map(([tag]) => attrs(tag));
      assert.equal(inputs.find(input => input.name === 'route')?.value, route, `Wrong inline category: ${url}`);
      const detailed = [...hrefs(quote)].map(href => new URL(href, url)).find(link => link.pathname === '/enquiry');
      assert.equal(detailed?.searchParams.get('route'), route, `Wrong detailed enquiry category: ${url}`);
      assert.equal(detailed?.searchParams.get('service'), location.pathname.slice('/pages/'.length), `Missing enquiry source: ${url}`);
      if (location.pathname === '/pages/bonbonniere-custom') {
        const heading = visible.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1] ?? '';
        for (const field of [heading, title, description, service.serviceType, service.description, quote]) {
          assert.match(field, /First Holy Communion/i, 'Missing First Holy Communion coverage');
        }
        assert.match(quote, /Event date/, 'Religious favours need a general event date');
      }
      // Footer links and links in the page body cannot stand in for the menu.
      for (const href of [...quoteServices, '#quote']) assert.ok(menu.has(href), `Header missing ${href}: ${url}`);
      const home = [...header.matchAll(/(<a\b[^>]*>)(.*?)<\/a>/gs)].find(([, tag]) => attrs(tag).href === '/');
      assert.match(home?.[2] ?? '', /<img\b[^>]*\ssrc="[^"]+"/, `Missing linked header logo: ${url}`);
      const toggle = [...header.matchAll(/<button\b[^>]*>/g)].map(([tag]) => attrs(tag)).find(button => button['aria-controls'] === 'studio-links');
      assert.ok(toggle?.['aria-expanded'] === 'false' && header.includes('id="studio-links"'), `Missing mobile menu toggle or target: ${url}`);
    }
    serviceCount++;
  }
  if (location.pathname === '/pages/wholesale' || location.pathname === '/services') {
    const main = visible.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1];
    assert.ok(main, `Missing main content: ${url}`);
    const destinations = hrefs(main);
    for (const href of destinations) assert.notEqual(new URL(href, url).pathname, '/pages/industrial', `Industrial service listed on ${url}`);
    if (location.pathname === '/pages/wholesale') {
      for (const href of [...quoteServices, '/products', '/work']) {
        if (href !== location.pathname) assert.ok(destinations.has(href), `Wholesale content missing direct link to ${href}`);
      }
    }
  }
  if (location.pathname === '/') {
    assert.ok(schemas.some(schema => schema['@type'] === 'WebSite'), 'Missing website name schema');
    const faq = schemas.find(schema => schema['@type'] === 'FAQPage');
    assert.ok(faq?.mainEntity.length, 'Missing FAQ schema');
    for (const question of faq.mainEntity) {
      assert.ok(visible.includes(question.name.replace(/&/g, '&amp;')), `FAQ question not visible: ${question.name}`);
      assert.ok(visible.includes(question.acceptedAnswer.text.slice(0, 40).replace(/&/g, '&amp;')), `FAQ answer not visible: ${question.name}`);
    }
  }
  if (/^\/products\/.+/.test(location.pathname)) {
    const item = schemas.find(schema => schema['@type'] === 'Product');
    assert.ok(item, `Missing product schema: ${url}`);
    assert.ok(item.image?.length, `Product needs a photograph: ${url}`);
    const offers = item.offers;
    // A piece sold across a size range carries an AggregateOffer; one sold at a single
    // price carries a plain Offer, because an aggregate whose bounds are equal is a
    // weaker signal than a real price. Both shapes are checked, neither is optional.
    assert.ok(['AggregateOffer', 'Offer'].includes(offers?.['@type']), `Product needs an offer: ${url}`);
    assert.equal(offers.priceCurrency, 'AUD', `Product prices must be in AUD: ${url}`);
    const shown = offers['@type'] === 'Offer' ? [offers.price] : [offers.lowPrice, offers.highPrice];
    assert.ok(shown.every(price => price > 0), `Bad price: ${url}`);
    if (offers['@type'] === 'AggregateOffer') assert.ok(offers.highPrice >= offers.lowPrice, `Bad price range: ${url}`);
    // A price is a promise to a buyer, so it has to appear on the page, not only in markup.
    for (const price of shown) assert.ok(visible.includes(`AU$${price}`), `Price not shown to visitors: AU$${price} on ${url}`);
    assert.ok(/etsy\.com\/au\/listing\/\d+/.test(offers.url), `Product must link to its listing: ${url}`);
    productCount++;
  }
  if (location.pathname.startsWith('/guides/')) {
    const article = schemas.find(schema => schema['@type'] === 'Article');
    assert.ok(article, `Missing article: ${url}`);
    assert.match(article.datePublished || '', /^\d{4}-\d{2}-\d{2}$/, `Article needs a publish date: ${url}`);
    assert.match(article.dateModified || '', /^\d{4}-\d{2}-\d{2}$/, `Article needs a modified date: ${url}`);
    assert.ok(article.dateModified >= article.datePublished, `Article modified before published: ${url}`);
  }
  for (const [tag] of visible.matchAll(/<img\b[^>]*>/g)) {
    const image = attrs(tag);
    assert.ok('alt' in image, `Missing image alt: ${url}`);
    assert.ok(Number(image.width) > 0 && Number(image.height) > 0, `Missing image dimensions: ${url}`);
    // A cache version belongs to the URL, not the exported filename.
    if (image.src?.startsWith('/')) assert.ok(fs.existsSync(path.join(root, new URL(image.src, url).pathname)), `Missing image: ${image.src}`);
    for (const candidate of (image.srcSet || image.srcset || '').split(',').filter(Boolean)) {
      const source = candidate.trim().split(/\s+/)[0];
      if (source.startsWith('/')) assert.ok(fs.existsSync(path.join(root, new URL(source, url).pathname)), `Missing responsive image: ${source}`);
    }
  }
  pages.set(location.pathname, { visible, url });
}
// Every product should be reachable from a relevant page besides the catalogue.
const productSources = new Map([...pages.keys()].filter(path => path.startsWith('/products/')).map(path => [path, new Set()]));
let links = 0;
for (const { visible, url } of pages.values()) {
  for (const [tag] of visible.matchAll(/<a\b[^>]*>/g)) {
    const href = attrs(tag).href;
    if (!href || /^(mailto:|tel:)/.test(href)) continue;
    const target = new URL(href, url);
    if (target.origin !== origin) continue;
    const page = pages.get(target.pathname);
    assert.ok(page || fs.existsSync(path.join(root, target.pathname)), `Broken link from ${url}: ${href}`);
    if (page && target.hash) assert.ok(page.visible.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`), `Missing anchor from ${url}: ${href}`);
    const source = new URL(url).pathname;
    if (source !== target.pathname) productSources.get(target.pathname)?.add(source);
    links++;
  }
}
for (const [, image] of sitemap.matchAll(/<image:loc>(.*?)<\/image:loc>/g)) {
  const location = new URL(decode(image));
  assert.equal(location.origin, origin);
  assert.ok(fs.existsSync(path.join(root, location.pathname)), `Missing sitemap image: ${image}`);
}
const robots = read(path.join(root, 'robots.txt'));
if (indexable) {
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  assert.ok(!/^Disallow: \/\s*$/m.test(robots), 'Indexable site blocks crawlers');
} else {
  assert.match(robots, /^Disallow: \/\s*$/m);
}
if (process.argv.includes('--expect-indexable')) assert.ok(indexable, 'Launch build is still noindex');
if (process.argv.includes('--expect-noindex')) assert.ok(!indexable, 'Draft build is indexable');
assert.match(read(path.join(root, '404.html')), /name="robots" content="[^"]*noindex/, '404 must not be indexed');
for (const [product, sources] of productSources) {
  assert.ok(sources.has('/products') && sources.size >= 2, 'Missing catalogue or contextual link to ' + product);
}
for (const [service, product] of Object.entries({
  'wedding-bonbonniere': 'personalised-rose-sculpture',
  'bonbonniere-custom': 'christening-coaster-bonbonniere',
  wholesale: 'first-tooth-favour-tag',
})) {
  const html = pages.get('/pages/' + service).visible;
  assert.ok(html.includes('id="pack-prices"') && hrefs(html).has('/products/' + product), 'Missing pack comparison for ' + service);
}
const redirects = JSON.parse(read('vercel.json')).redirects;
const blogInventory = JSON.parse(read('docs/shopify-blog-inventory.json'));
for (const entry of blogInventory) {
  const source = new URL(entry.url).pathname;
  const matches = redirects.filter(rule => rule.source === source);
  assert.equal(matches.length, 1, `Expected one legacy blog redirect: ${source}`);
  assert.equal(matches[0].destination, entry.destination, `Blog migration map drift: ${source}`);
  assert.equal(matches[0].statusCode, entry.statusCode, `Blog migration status drift: ${source}`);
  assert.equal(entry.statusCode, 301, `Blog consolidation must be permanent: ${source}`);
}
for (const rule of redirects) {
  assert.ok(!/etsy\.com/.test(rule.destination), `Redirect still leaves the site for Etsy: ${rule.source}`);
  assert.ok(!pages.has(rule.source), `Redirect hides a real page: ${rule.source}`);
  if (rule.destination.startsWith('/')) {
    const target = new URL(rule.destination, origin);
    assert.ok(pages.has(target.pathname), `Missing redirect destination: ${rule.destination}`);
    if (target.hash) assert.ok(pages.get(target.pathname).visible.includes(`id="${target.hash.slice(1)}"`));
  }
}
execFileSync(process.execPath, ['scripts/sync-redirects.mjs', '--check'], { stdio: 'inherit' });
console.log(`SEO checks passed: ${pages.size} pages, ${links} internal links, ${breadcrumbCount} breadcrumb trails, ${serviceCount} services, ${productCount} products, ${entries.length} dated sitemap entries; ${indexable ? 'indexable' : 'noindex draft'}.`);
