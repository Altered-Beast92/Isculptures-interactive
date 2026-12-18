# Mobile and Google Ads landing page audit

18 December 2026 · Impeccable Sculptures

The review covered the local Next.js export, the shared enquiry form and Cloudflare worker, the supplied screenshots and campaign brief. No live leads, advertising events, deployments or account changes were made. Conversion rate and lead quality still need live measurement.

## What changed

| Area | Before | After |
| --- | --- | --- |
| Mobile homepage | Two quote prompts, dense copy, extra links and finish controls competed for the first screen. | Centred headline, short introduction, prominent bulk quote and a secondary printer action. The quote shortcut returns to the header when the main button leaves view. Finish swatches appear during printing. |
| Landing pages | The photo came before the main explanation and quote action on phones. A fixed bar could cover the introduction. | Customers see the service, location, delivery coverage, quote action and free mockup first. The bar steps aside around quote links, forms, open menus and editing. |
| Detailed enquiries | The link always selected the file category. Corporate short forms also used the event category. | The short form and detailed link use the same service category and prompts. Explicit file links still work. A description, name and email are sufficient. |
| Continuing a quote | Moving to a different page could discard answers. | A normal same-tab transition carries shared answers, the reference, completed uploads and any valid verification ticket in memory. A second wholesale quantity becomes an editable note. Customers can change category. Opening a new tab or refreshing starts a fresh form. |
| Religious favours | Communion searches led to a page focused on christenings and baptisms. | The existing URL now covers First Holy Communion, family celebrations and parish events in visible copy, metadata, service schema, navigation and the form. The date field reads “Event date”. |
| Packaging | General copy could imply every favour included a box and ribbon. | Individual clear gift boxes and ribbon are available. The quote confirms arrangements and any costs. Advertised boxed roses and icon sets keep their stated inclusions. |
| Tracking | Ads received contact data through global user data. Attribution only retained three UTM values and could miss auto-tagged visits. | A matching successful worker reference triggers the existing Ads conversion once. Failed attempts do not count. Custom tracking excludes contact and project data. Campaign fields and Google click identifiers stay with the private enquiry. |

## Enquiry routing

All six landing pages retain their inline form at `#quote`. The detailed link passes `route` and the service slug separately. An event or presentation date remains distinct from a requested delivery date.

| Landing page | Detailed category | Route | Optional date |
| --- | --- | --- | --- |
| `/pages/wholesale` | Business & repeat orders | `supply` | Needed by |
| `/pages/ongoing-supply` | Business & repeat orders | `supply` | First delivery |
| `/pages/events-custom-gifts` | Business & repeat orders | `supply` | Event date |
| `/pages/trophies-awards` | Business & repeat orders | `supply` | Presentation date |
| `/pages/wedding-bonbonniere` | Event favours & gifts | `bulk` | Wedding date |
| `/pages/bonbonniere-custom` | Event favours & gifts | `bulk` | Event date |

Industrial enquiries remain accessible directly at `/pages/industrial` and excluded from the homepage, navigation and service listings. Existing URLs, canonical links, advertised prices and minimums are unchanged. Contract production timing remains subject to the quote.

## Verification

| Check | Result |
| --- | --- |
| Build | `npm run build`, `npm run build:web` and the standalone worker dry run passed. The indexable production configuration was tested locally. The regular local build remains noindex. |
| Type checking and tests | `npm run typecheck` passed for both projects. All 36 Node tests passed. `git diff --check` passed. The repository has no lint script or configured linter. |
| SEO and guides | 62 sitemap pages, 2,737 internal links and 128 redirects checked. All 11 guides passed with one existing advisory about the awards guide's lack of product links. |
| Browser submissions | 12 of 12 passed across the six pages, covering both form paths. Each test checked missing answers, invalid email, a failed API request, retry, source, campaign, telephone click and one confirmed conversion. The browser intercepted all network requests. |
| Responsive layout | Chromium at 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024 and 1440 × 900. No page overflow. All six primary actions fit the first screen. Checked navigation, image loading, sticky controls, keyboard focus, errors and reduced motion. Also inspected the homepage in phone landscape. |
| Accessibility | Automated axe checks found no WCAG A/AA violations in 18 sampled states at 320 and 1440 pixels. This is a limited automated check. |
| Files and verification | Mocked an attachment at 320 and 390 pixels. It uploaded once and stayed with the reference through the detailed form and a category change. One verification covered that transition. The test also exercised renewal before expiry and recovery from a rejected ticket. |
| Printer | Mobile fallback uses up to 61 distinct animation frames per finish, previously 121. Loading the 3D renderer waits for visibility. A separate software WebGL test at 390 and 1440 pixels observed redraws on scroll and finish changes, with zero additional draws while idle. |

The local checkout now includes the four catalogue and guide commits through `1588e91`. The December landing-page minimums and prices are unchanged. The baby shower and church shop guides now show 16 December as their revision date.

## Before release

1. Review the [measurement checklist](launch-checklist.md#measurement) in Google Ads and GA4. Verify the tag destinations, primary conversion actions, automatic collection of customer data and history-change page views. A telephone click measures intent to call.
2. Older November guide-writing notes differ on minimums. Reconcile these notes with the December landing pages before drafting future copy.
3. When release is approved, publish the updated enquiry worker alongside the website so the extra campaign fields are retained. Confirm the production environment's indexing flag and inspect the existing religious favours URL after release.
4. Check real-device keyboards and hosted loading performance. Compare qualified enquiries per paid visit and cost per qualified enquiry by service once live data is available. Local tests cannot establish Google Ads receipt, email delivery, rankings or real-device performance.

## Files changed

| Area | Files |
| --- | --- |
| Homepage and navigation | `app/components/occasion-hero.tsx`, `app/components/occasion-hero.module.css`, `app/components/site-nav.tsx`, `app/components/site-footer.tsx`, `app/components/mobile-cta.tsx`, `app/components/studio-range.tsx`, `app/occasion-site.css` |
| Service pages and guides | `app/pages/[slug]/page.tsx`, `app/pages/[slug]/landing.module.css`, `content/services.ts`, `content/guides.ts`, `app/guides/posts/custom-trophies-corporate-awards.tsx`, `app/guides/posts/personalised-wedding-bonbonniere.tsx`, `lib/site.ts` |
| Enquiry and tracking | `app/enquiry/page.tsx`, `app/components/enquiry-form.tsx`, `lib/enquiry.ts`, `lib/analytics.ts`, `lib/google-tag.ts`, `app/layout.tsx`, `app/components/site-analytics.tsx` |
| Checks and documentation | `scripts/check-enquiries.mjs`, `scripts/check-seo.mjs`, `tests/analytics.test.mjs`, `tests/enquiry.test.mjs`, `docs/launch-checklist.md`, `docs/landing-page-audit-2026-12-18.md` |
