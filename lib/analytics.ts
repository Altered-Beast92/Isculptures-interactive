'use client';
import { track as vercelTrack } from '@vercel/analytics';
import { normaliseCampaign, ROUTES, type Enquiry, type EnquiryRoute } from './enquiry';
import { LANDING_PAGES } from './site';

type Event = 'enquiry_started' | 'enquiry_submitted' | 'enquiry_error' | 'contact_click' | 'etsy_click';
type GtagWindow = Window & { gtag?: (...args: unknown[]) => void; clarity?: (...args: unknown[]) => void };
type Attribution = Pick<Enquiry, 'referrerHost' | 'campaign'>;
const attributionKey = 'isculptures-attribution';
let attribution: Attribution | undefined;
const confirmed = new Set<string>();

/** Retain the originating service when the customer chooses a file upload or longer brief.
 * Only accept known public service slugs. Never send free-form URL parameters to analytics. */
export function serviceSource() {
  const path = window.location.pathname.replace(/\/$/, '');
  const candidate = path === '/enquiry'
    ? '/pages/' + new URLSearchParams(window.location.search).get('service')
    : path;
  return LANDING_PAGES.includes(candidate) ? candidate : undefined;
}

/** Retain the latest tagged visit in this tab, including Google auto-tagged visits without
 *  utm_source. Internal links need no tracking query string. Only the enquiry receives this data. */
export function enquirySource() {
  const query = new URLSearchParams(window.location.search);
  const campaign = normaliseCampaign({
    source: query.get('utm_source'), medium: query.get('utm_medium'), campaign: query.get('utm_campaign'),
    id: query.get('utm_id'), content: query.get('utm_content'), term: query.get('utm_term'),
    gclid: query.get('gclid'), gbraid: query.get('gbraid'), wbraid: query.get('wbraid'),
  });
  if (!attribution) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(attributionKey) || 'null');
      if (typeof saved?.referrerHost === 'string') {
        attribution = { referrerHost: saved.referrerHost, campaign: normaliseCampaign(saved.campaign) };
      }
    } catch { /* Ignore unavailable storage and malformed entries. */ }
  }
  if (!attribution || Object.values(campaign).some(Boolean)) {
    let referrerHost = '';
    try { if (document.referrer) referrerHost = new URL(document.referrer).hostname; } catch { /* Optional. */ }
    attribution = { referrerHost, campaign };
    try { sessionStorage.setItem(attributionKey, JSON.stringify(attribution)); } catch { /* Keep it in memory for client navigation. */ }
  }
  return { sourcePath: serviceSource() || window.location.pathname, ...attribution };
}

// A blocked or broken tracker must never turn a successful submission into a retry.
function attempt(send: () => void) {
  try { send(); } catch { /* Tracking is optional. */ }
}

/** Only a confirmed worker reference and a category belong here. The privacy notice
 *  covers replying to an enquiry, not sharing contact details with advertising providers. */
export function trackEnquiryConversion(transactionId: string, route: EnquiryRoute) {
  if (!transactionId || confirmed.has(transactionId)) return;
  confirmed.add(transactionId);
  track('enquiry_submitted', route);
  attempt(() => (window as GtagWindow).gtag?.('event', 'conversion', {
    send_to: 'AW-16848127291/0_VsCI__nL8dELuK6OE-',
    transaction_id: transactionId,
    value: 1,
    currency: 'AUD',
  }));
}

/** The second argument is a category, contact channel or catalogue slug, never form data. */
export function track(event: Event, route?: string) {
  if (event.startsWith('enquiry_') && !ROUTES.includes(route as EnquiryRoute)) return;
  const service = serviceSource();
  const parameters = { ...(route ? { enquiry_type: route } : {}), ...(service ? { source_service: service.slice('/pages/'.length) } : {}) };
  const detail = { event, ...parameters };
  const target = window as GtagWindow;
  // The Google tag (production only) records these as Google Analytics events.
  attempt(() => target.gtag?.('event', event, parameters));
  if (event === 'contact_click' && route === 'phone') {
    attempt(() => target.gtag?.('event', 'conversion', {
      send_to: 'AW-16848127291/XmQECJL_nL8dELuK6OE-',
      value: 1,
      currency: 'AUD',
      transport_type: 'beacon',
    }));
  }
  // Custom events are a paid Vercel Analytics feature; on Hobby this is a no-op and
  // page views still record, so Clarity below is what proves the funnel for now.
  attempt(() => vercelTrack(event, parameters));
  attempt(() => target.clarity?.('event', event));
  attempt(() => window.dispatchEvent(new CustomEvent('isculptures:analytics', { detail })));
}

