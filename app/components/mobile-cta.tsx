'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONTACT, LANDING_PAGES } from '../../lib/site';

const typing = (target: EventTarget | null) => target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;

/** Phone call bar: Call and Get a quote, fixed to the bottom of the screen. CSS shows it only below
 *  760px. On most pages it appears once the visitor has scrolled past the first screen. On the
 *  landing pages Google Ads sends visitors to, it is there from the first screen, and Get a quote
 *  scrolls to the page's own short form instead of leaving for the quote page.
 *  It steps aside while the form is in view or a field has focus, and
 *  it is not rendered on the quote page, where the form is the call to action.
 *  The Call link is counted by the delegated tel: tracking in the site menu, which fires the
 *  Google Ads "Phone number click" conversion. */
export default function MobileCta() {
  const pathname = usePathname();
  const landing = LANDING_PAGES.includes(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inQuote, setInQuote] = useState(false);
  useEffect(() => {
    const quote = landing && document.getElementById('quote');
    if (!quote) return;
    const observer = new IntersectionObserver(([entry]) => setInQuote(entry.isIntersecting), {
      rootMargin: '-80px 0px -110px',
    });
    observer.observe(quote);
    return () => observer.disconnect();
  }, [pathname, landing]);
  useEffect(() => {
    if (landing || pathname === '/' || pathname === '/enquiry') return;
    const update = () => setScrolled(window.scrollY > 320);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname, landing]);
  useEffect(() => {
    const focusIn = (event: FocusEvent) => { if (typing(event.target)) setEditing(true); };
    // Moving from one field to the next keeps the bar away; leaving the form brings it back.
    const focusOut = (event: FocusEvent) => { if (!typing(event.relatedTarget)) setEditing(false); };
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    return () => { document.removeEventListener('focusin', focusIn); document.removeEventListener('focusout', focusOut); };
  }, []);
  // The homepage already keeps the call and quote controls in its sticky header.
  if (pathname === '/enquiry' || pathname === '/') return null;
  return <nav className={'mobile-cta' + ((landing ? !inQuote : scrolled) && !editing ? ' is-shown' : '')} aria-label="Call or get a quote">
    <a className="mobile-cta-call" href={'tel:' + CONTACT.tel}>Call {CONTACT.phone}</a>
    <a className="mobile-cta-quote" href={landing ? '#quote' : '/enquiry'}>Get a quote <span aria-hidden="true">{landing ? '↓' : '↗'}</span></a>
  </nav>;
}
