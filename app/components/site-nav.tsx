'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '../../lib/analytics';
import BrandLogo from './brand-logo';
import { CONTACT, LANDING_PAGES, showStatuesLink } from '../../lib/site';

const groups = [
  { id: 'bulk', label: 'Bulk & wholesale', links: [
    ['Wholesale & bulk orders', 'Custom batches for businesses and shops', '/pages/wholesale'],
    ['B2B contract production', 'Repeat orders and ongoing supply', '/pages/ongoing-supply'],
  ] },
  { id: 'corporate', label: 'Corporate', links: [
    ['Awards & trophies', 'Names, logos and presentation sets', '/pages/trophies-awards'],
    ['Corporate gifts', 'Branded gifts and event merchandise', '/pages/events-custom-gifts'],
  ] },
  { id: 'events', label: 'Weddings & events', links: [
    ['Wedding bonbonniere', 'Personalised favours for your guests', '/pages/wedding-bonbonniere'],
    ['Christenings & baptisms', 'Boxed keepsakes and guest favours', '/pages/bonbonniere-custom'],
  ] },
] as const;

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const landing = LANDING_PAGES.includes(pathname);
  useEffect(() => { setOpen(false); setOpenGroup(null); }, [pathname]);
  useEffect(() => {
    if (!openGroup && !open) return;
    const outside = (event: Event) => {
      if (!(event.target instanceof Node) || links.current?.contains(event.target) || toggle.current?.contains(event.target)) return;
      setOpen(false);
      setOpenGroup(null);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [openGroup, open]);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    try {
      if (!sessionStorage.getItem('isculptures-attribution') || query.has('utm_source')) {
        const referrerHost = document.referrer ? new URL(document.referrer).hostname : '';
        sessionStorage.setItem('isculptures-attribution', JSON.stringify({ referrerHost, campaign: { source: query.get('utm_source') || '', medium: query.get('utm_medium') || '', campaign: query.get('utm_campaign') || '' } }));
      }
    } catch { /* Attribution is optional when browser storage is unavailable. */ }
    // Delegated from the document so static product pages stay server-rendered: a click
    // handler on every buy button would make each of them a client component.
    const outboundClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      const href = link?.getAttribute('href') || '';
      if (/^(mailto:|tel:)/.test(href)) return track('contact_click', href.startsWith('tel:') ? 'phone' : 'email');
      // Which product page sent the click matters more than the click itself, so the
      // slug is read back off the campaign tag the link already carries.
      if (/^https:\/\/www\.etsy\.com\/au\/listing\//.test(href)) {
        const slug = new URLSearchParams(href.split('?')[1] || '').get('utm_content') || 'unknown';
        track('etsy_click', slug);
      }
      // Shop-front links are counted by where they sit: shop-header or shop-footer.
      if (/^https:\/\/www\.etsy\.com\/au\/shop\//.test(href)) track('etsy_click', 'shop-' + (new URLSearchParams(href.split('?')[1] || '').get('utm_campaign') || 'unknown'));
    };
    document.addEventListener('click', outboundClick);
    return () => document.removeEventListener('click', outboundClick);
  }, []);
  useEffect(() => {
    const legacy = () => { if (window.location.hash === '#project') window.location.replace('/enquiry' + window.location.search); };
    legacy(); window.addEventListener('hashchange', legacy);
    return () => window.removeEventListener('hashchange', legacy);
  }, []);
  const closeGroup = (id: string) => { setOpenGroup(null); document.getElementById('nav-toggle-' + id)?.focus(); };
  return <header className="studio-header">
    <nav aria-label="Main navigation" onKeyDown={event => {
      if (event.key !== 'Escape') return;
      if (openGroup) closeGroup(openGroup);
      else if (open) { setOpen(false); toggle.current?.focus(); }
    }}>
      <BrandLogo/>
      <button ref={toggle} className="studio-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="studio-links" onClick={() => {setOpen(!open);setOpenGroup(null);}}><span/><span className="toggle-label">{open ? 'Close' : 'Menu'}</span></button>
      <div className="studio-links" ref={links} data-open={open} id="studio-links">
        {groups.map(group => <div className="studio-group" data-current={group.links.some(([, , href]) => href === pathname)} key={group.id} onBlur={event => {
          if (!open && openGroup === group.id && !event.currentTarget.contains(event.relatedTarget)) setOpenGroup(null);
        }}>
          <button type="button" id={'nav-toggle-' + group.id} aria-expanded={openGroup === group.id} aria-controls={'studio-' + group.id} onClick={() => setOpenGroup(openGroup === group.id ? null : group.id)}>{group.label}</button>
          <div id={'studio-' + group.id} hidden={openGroup !== group.id}>
            {group.links.map(([label,note,href])=><a href={href} key={href} aria-current={pathname === href ? 'page' : undefined}>{label}<small>{note}</small></a>)}
          </div>
        </div>)}
        <a href="/pages/custom-toy-making" aria-current={pathname === '/pages/custom-toy-making' ? 'page' : undefined}>Toys &amp; collectibles</a>
        {showStatuesLink(pathname) && <a href="/products" aria-current={pathname === '/products' ? 'page' : undefined}>Statues &amp; icons</a>}
        <a href="/work" aria-current={pathname === '/work' ? 'page' : undefined}>Our work</a>
        <a className="studio-mobile-link" href="/guides">Guides</a>
        <a className="studio-mobile-link" href="/services">All services</a>
      </div>
      <a className="studio-phone" href={'tel:' + CONTACT.tel} aria-label={'Call ' + CONTACT.phone}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h4l2 5-2 3q2 4 6 6l3-2 5 2v4C11 23 1 13 3 3Z" stroke="currentColor" fill="none" strokeLinejoin="round" strokeWidth="1.7"/></svg>
        <span>{CONTACT.phone}</span>
      </a>
      {pathname !== '/enquiry' && <a className="studio-action" href={landing ? '#quote' : '/enquiry'}>Get a quote <span aria-hidden="true">{landing ? '↓' : '↗'}</span></a>}
    </nav>
  </header>;
}
