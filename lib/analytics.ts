'use client';
import { track as vercelTrack } from '@vercel/analytics';


type Event = 'enquiry_started' | 'enquiry_submitted' | 'enquiry_error' | 'contact_click' | 'etsy_click';


/** `detail` carries the enquiry route for enquiry events and the product slug for an
 *  etsy_click, which is what makes it possible to tell which pages send buyers. */
export function track(event: Event, route?: string) {
  const detail = { event, ...(route ? { enquiry_type: route } : {}) };
  const target = window as Window & { gtag?: (...args: unknown[]) => void; clarity?: (...args: unknown[]) => void };
  // The Google tag (production only) records these as Google Analytics events.
  target.gtag?.('event', event, route ? { enquiry_type: route } : {});
  if (event === 'contact_click' && route === 'phone') {
    target.gtag?.('event', 'conversion', {
      send_to: 'AW-16848127291/XmQECJL_nL8dELuK6OE-',
    });
  }
  // Custom events are a paid Vercel Analytics feature; on Hobby this is a no-op and
  // page views still record, so Clarity below is what proves the funnel for now.
  vercelTrack(event, route ? { enquiry_type: route } : undefined);
  target.clarity?.('event', event);
  window.dispatchEvent(new CustomEvent('isculptures:analytics', { detail }));
}

