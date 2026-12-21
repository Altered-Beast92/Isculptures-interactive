import type { MetadataRoute } from 'next';
import { services } from '../content/services';
import { projects } from '../content/projects';
import { guides } from '../content/guides';
import { policies } from '../content/policies';
import { products } from '../content/products';
import { SITE_URL, CONTENT_DATES } from '../lib/site';
import { guidesByUpdated, guideUpdated } from '../lib/guides';
export const dynamic = 'force-static';
// Every URL carries a lastmod. Crawlers use it to decide what to re-fetch, and a sitemap
// that reports nothing gives them no reason to come back after content changes.
const stamp = (url: string, updated: string) => ({ url: SITE_URL + url, lastModified: new Date(updated + 'T00:00:00Z') });
const productComparisonsUpdated = '2026-12-21';
const latest = (...dates: string[]) => dates.reduce((a, b) => (b > a ? b : a));
export default function sitemap(): MetadataRoute.Sitemap {
  // The homepage ("From the blog") and /guides list the newest posts, so they change whenever a guide does.
  const newestGuide = guideUpdated(guidesByUpdated()[0]);
  return [
    stamp('/', latest(CONTENT_DATES.home.updated, newestGuide)),
    stamp('/enquiry', CONTENT_DATES.enquiry.updated),
    stamp('/work', latest(...projects.map(item => item.updated ?? CONTENT_DATES.projects.updated))),
    stamp('/services', latest(...services.map(item => item.updated ?? CONTENT_DATES.services.updated))),
    stamp('/pages/industrial', '2026-12-16'),
    stamp('/guides', latest(CONTENT_DATES.guides.updated, newestGuide)),
    stamp('/products', latest(productComparisonsUpdated, ...products.map(item => item.updated ?? CONTENT_DATES.site.updated))),
    ...guides.map(item => stamp('/guides/' + item.slug, guideUpdated(item))),
    ...services.map(item => stamp('/pages/' + item.slug, item.updated ?? CONTENT_DATES.services.updated)),
    ...policies.map(item => stamp('/policies/' + item.slug, CONTENT_DATES.site.updated)),
    ...products.map(item => stamp('/products/' + item.slug, latest(item.updated ?? CONTENT_DATES.site.updated, productComparisonsUpdated))),
    ...projects.map(project => ({
      ...stamp('/work/' + project.slug, project.updated ?? CONTENT_DATES.projects.updated),
      images: project.images.map(image => SITE_URL + image.src),
    })),
  ];
}
