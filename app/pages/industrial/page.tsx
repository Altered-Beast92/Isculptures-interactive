import { CONTACT, pageMetadata, SITE_URL } from '../../../lib/site';
import Breadcrumbs from '../../components/breadcrumbs';
import EnquiryForm from '../../components/enquiry-form';

const path = '/pages/industrial';
const title = 'Industrial 3D printing in Sydney';
const description = 'Get a quote from Impeccable Sculptures for custom parts, jigs, fixtures, enclosures and prototypes. 3D printed in Sydney with Australia-wide delivery.';
export const metadata = pageMetadata(title, description, path);

// Accept direct enquiries without listing industrial work in the services index.
export default function IndustrialEnquiries() {
  const page = { '@context': 'https://schema.org', '@type': 'WebPage', url: SITE_URL + path, name: title, description };
  return <main id="main-content" className="document-page service-page">
    <Breadcrumbs items={[{ name: title, path }]}/>
    <header className="page-intro">
      <p className="section-tag">Impeccable Sculptures · Sydney 3D printing studio</p>
      <h1>Custom 3D printed parts and prototypes</h1>
      <p className="document-lede">We print custom parts, jigs, fixtures, enclosures and prototypes in our Sydney studio and deliver Australia-wide. Send us a sketch, a CAD file or a rough description for a quote.</p>
      <div className="service-actions"><a className="studio-action" href="#quote">Get a quote <span aria-hidden="true">↓</span></a></div>
    </header>
    <section className="service-quote" id="quote" aria-labelledby="industrial-quote-title">
      <div className="service-quote-intro">
        <h2 id="industrial-quote-title">Tell us about your part</h2>
        <p>What does it need to do? Let us know if it has to fit another component or stand up to heat, wear or outdoor use.</p>
        <div className="service-quote-call">
          <a href="/enquiry?route=file&service=industrial">Start a detailed enquiry / upload CAD <span aria-hidden="true">↗</span></a>
          <a href={'tel:' + CONTACT.tel}>Call {CONTACT.phone}</a>
          <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>
        </div>
      </div>
      <div>
        <EnquiryForm quick={{
          route: 'file',
          service: 'industrial',
          prompt: 'Describe the part or prototype, rough dimensions, material needs and quantity. You can attach CAD files on the detailed enquiry page.',
          dateLabel: 'Needed by',
          quantityLabel: 'Quantity',
        }}/>
        <noscript><p>Please enable JavaScript to use this form, or email <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>.</p></noscript>
      </div>
    </section>
    <section className="service-cta">
      <div><h2>Need branded products in bulk?</h2>
        <p>We also print merchandise and retail stock for businesses, from a first batch to ongoing supply.</p>
      </div>
      <a className="studio-action" href="/pages/wholesale">Explore bulk printing <span aria-hidden="true">↗</span></a>
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }}/>
  </main>;
}
