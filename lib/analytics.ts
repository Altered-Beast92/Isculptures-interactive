'use client';
import { track as vercelTrack } from '@vercel/analytics';
import { LANDING_PAGES } from './site';


type Event = 'enquiry_started' | 'enquiry_submitted' | 'enquiry_error' | 'contact_click' | 'etsy_click';

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void; clarity?: (...args: unknown[]) => void };

/** Normalises common Australian phone numbers (e.g. 0437 383 684 -> +61437383684) for Google Ads
 *  Enhanced Conversions E.164 matching; returns undefined when the value is not a plausible number. */
function e164Phone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/[\s()-]+/g, '');
  if (/^\+\d{8,15}$/.test(cleaned)) return cleaned;
  if (/^0[23478]\d{8}$/.test(cleaned)) return '+61' + cleaned.slice(1);
  return undefined;
}

/** Fires the Google Ads "Enquiry submitted" conversion with Enhanced Conversions user_data before
 *  the form unmounts into the thank-you state. */
export function trackEnquiryConversion(transactionId: string, contact?: { email?: string; phone?: string }) {
  const target = window as GtagWindow;
  const email = contact?.email?.trim().toLowerCase();
  const phone_number = e164Phone(contact?.phone);
  if (email || phone_number) {
    target.gtag?.('set', 'user_data', {
      ...(email ? { email } : {}),
      ...(phone_number ? { phone_number } : {}),
    });
  }
  target.gtag?.('event', 'conversion', {
    send_to: 'AW-16848127291/0_VsCI__nL8dELuK6OE-',
    transaction_id: transactionId,
    value: 1,
    currency: 'AUD',
  });
}

/** Retain the originating service when the customer chooses a file upload or longer brief.
 * Only accept known public service slugs. Never send free-form URL parameters to analytics. */
export function serviceSource() {
  const path = window.location.pathname.replace(/\/$/, '');
  const candidate = path === '/enquiry'
    ? '/pages/' + new URLSearchParams(window.location.search).get('service')
    : path;
  return LANDING_PAGES.includes(candidate) ? candidate : undefined;
}

/** `detail` carries the enquiry route for enquiry events and the product slug for an
 *  etsy_click, which is what makes it possible to tell which pages send buyers. */
export function track(event: Event, route?: string) {
  const service = serviceSource();
  const parameters = { ...(route ? { enquiry_type: route } : {}), ...(service ? { source_service: service.slice('/pages/'.length) } : {}) };
  const detail = { event, ...parameters };
  const target = window as GtagWindow;
  // The Google tag (production only) records these as Google Analytics events.
  target.gtag?.('event', event, parameters);
  if (event === 'contact_click' && route === 'phone') {
    target.gtag?.('event', 'conversion', {
      send_to: 'AW-16848127291/XmQECJL_nL8dELuK6OE-',
      value: 1,
      currency: 'AUD',
      transport_type: 'beacon',
    });
  }
  // Custom events are a paid Vercel Analytics feature; on Hobby this is a no-op and
  // page views still record, so Clarity below is what proves the funnel for now.
  vercelTrack(event, parameters);
  target.clarity?.('event', event);
  window.dispatchEvent(new CustomEvent('isculptures:analytics', { detail }));
}

