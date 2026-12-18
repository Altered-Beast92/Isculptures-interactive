'use client';
import { usePathname } from 'next/navigation';
import { CONTACT, GBP_URL, OPENING_HOURS, openingHoursText, etsyShopLink, LANDING_PAGES, showStatuesLink } from '../../lib/site';
import BrandLogo from './brand-logo';

const groups = [
  { title: 'Services', links: [
    ['All services', '/services'],
    ['Wholesale & bulk orders', '/pages/wholesale'],
    ['Corporate gifts & event favours', '/pages/events-custom-gifts'],
    ['Toys & collectibles', '/pages/custom-toy-making'],
    ['Wedding bonbonniere', '/pages/wedding-bonbonniere'],
    ['Christening, baptism & Communion favours', '/pages/bonbonniere-custom'],
    ['Repeat orders & supply', '/pages/ongoing-supply'],
    ['Trophies & awards', '/pages/trophies-awards'],
  ] },
  { title: 'Studio', links: [
    ['Statues & icons', '/products'],
    ['Our work', '/work'],
    ['Materials & finishes', '/#materials'],
    ['Blog', '/guides'],
    ['About us', '/pages/about'],
    ['Get a quote', '/enquiry'],
  ] },
  { title: 'Information', links: [
    ['Privacy notice', '/policies/privacy-policy'],
    ['Enquiries & orders', '/policies/terms-of-service'],
    ['Delivery', '/policies/shipping-policy'],
    ['Order issues', '/policies/refund-policy'],
  ] },
] as const;

export default function SiteFooter() {
  const pathname = usePathname();
  const landing = LANDING_PAGES.includes(pathname);
  return <footer className="studio-footer">
    <div className="studio-columns">
      <div className="studio-details">
        <BrandLogo/>
        <p>Sydney, NSW · Australia-wide delivery</p>
        <a href={'tel:' + CONTACT.tel}>{CONTACT.phone}</a>
        <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>
        {OPENING_HOURS.length > 0 && <p>{openingHoursText()}</p>}
      </div>
      {groups.map(group =>
        <div key={group.title}>
          <strong>{group.title}</strong>
          {group.links
            .filter(([,href]) => href !== '/products' || showStatuesLink(pathname))
            .map(([label,href]) => <a key={href} href={landing && href === '/enquiry' ? '#quote' : href}>{label}</a>)}
        </div>
      )}
    </div>
    <div className="studio-bottom">
      <small>© {new Date().getFullYear()} {CONTACT.name}</small>
      {GBP_URL && <a href={GBP_URL} target="_blank" rel="noopener">Google reviews ↗</a>}
      {!landing && <>
        <a href="https://www.instagram.com/impeccablesculptures/" target="_blank" rel="noreferrer">Instagram ↗</a>
        <a href="https://www.facebook.com/isculptures" target="_blank" rel="noreferrer">Facebook ↗</a>
        <a href={etsyShopLink('footer')} target="_blank" rel="noopener">Shop single pieces on Etsy ↗</a>
      </>}
    </div>
  </footer>;
}
