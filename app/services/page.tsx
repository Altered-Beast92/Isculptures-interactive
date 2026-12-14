import { services } from '../../content/services';
import { CONTACT, pageMetadata } from '../../lib/site';
import Breadcrumbs from '../components/breadcrumbs';
import MockupNote from '../components/mockup-note';
export const metadata = pageMetadata('3D printing services in Sydney', 'Explore Sydney 3D printing for wholesale and repeat orders, custom toys and collectibles, awards, branded gifts and wedding favours.', '/services');
const directory = [
  ...services.filter(service => service.slug !== 'about').map(service => ({
    href: '/pages/' + service.slug, label: service.eyebrow, title: service.heading ?? service.title, text: service.description,
  })),
  { href: '/products', label: 'THE COLLECTION', title: 'Statues, icons & keepsakes', text: 'Browse designs for parish shops, retailers and individual gifts. Ask about a mixed wholesale order.' },
  { href: '/work', label: 'CUSTOM PROJECTS', title: 'Sculptures, souvenirs & accessories', text: 'Explore past commissions, from character figures to custom-shaped tags and personalised gift boxes.' },
];

export default function ServicesPage() {
  return <main id="main-content" className="document-page services-index">
    <Breadcrumbs items={[{ name: 'Services', path: '/services' }]}/>
    <header className="page-intro"><p className="section-tag">SERVICES</p><h1>What do you need printed?</h1><p className="document-lede">Stock for your shop, a collectible series or gifts for an event. Start with the closest match below.</p></header>
    <ol className="service-index">
      {directory.map(({ href, label, title, text }, index) => <li key={href}><a href={href}>
        <span className="service-index-number">{String(index + 1).padStart(2, '0')}</span>
        <div className="service-index-title"><span className="section-tag">{label}</span><h2>{title}</h2></div>
        <p>{text}</p><span className="service-index-arrow" aria-hidden="true">↗</span>
      </a></li>)}
    </ol>
    <section className="service-cta">
      <div><p className="section-tag">NOT SURE?</p><h2>Just send us your idea.</h2><p>Tell us what you want made, roughly how many and when. We’ll work out the best way to do it.</p><MockupNote/></div>
      <div className="service-cta-actions"><a className="primary" href="/enquiry">Get a quote <span aria-hidden="true">↗</span></a><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a><a href={'tel:' + CONTACT.tel}>{CONTACT.phone}</a></div>
    </section>
  </main>;
}
