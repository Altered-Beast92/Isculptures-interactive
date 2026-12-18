'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CONTACT, LANDING_PAGES } from '../../lib/site';

const typing = (target: EventTarget | null) => target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;

/** Keep a phone shortcut between quote actions without covering the actions or the form. */
export default function MobileCta() {
  const pathname = usePathname();
  const landing = LANDING_PAGES.includes(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inQuote, setInQuote] = useState(true);
  useEffect(() => {
    if (!landing) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setInQuote(visible.size > 0);
    }, { rootMargin: '-64px 0px 0px' });
    document.querySelectorAll('#quote, main a[href="#quote"]').forEach(element => observer.observe(element));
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
