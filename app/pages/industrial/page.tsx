import { pageMetadata, SITE_URL } from '../../../lib/site';
import Breadcrumbs from '../../components/breadcrumbs';

const path = '/pages/industrial';
const title = 'Industrial 3D printing enquiries';
const description = 'Contact RegenLabs AU for industrial parts and prototypes. Impeccable Sculptures handles custom merchandise, keepsakes and retail stock.';
export const metadata = pageMetadata(title, description, path);

// Preserve the old inbound URL without advertising industrial work as a studio service.
export default function IndustrialEnquiries() {
  const page = { '@context': 'https://schema.org', '@type': 'WebPage', url: SITE_URL + path, name: title, description };
  return <main id="main-content" className="document-page service-page">
    <Breadcrumbs items={[{ name: title, path }]}/>
    <header className="page-intro">
      <p className="section-tag">RegenLabs AU</p>
      <h1>{title}</h1>
      <p className="document-lede">For functional parts, jigs, fixtures or engineering prototypes, take your project to RegenLabs AU.</p>
      <div className="service-actions"><a className="studio-action" href="https://regenlabsau.com/">Visit RegenLabs AU <span aria-hidden="true">↗</span></a></div>
    </header>
    <section className="service-cta">
      <div><h2>Looking for branded products?</h2>
        <p>Impeccable Sculptures prints merchandise, retail stock, trophies, collectibles and event favours in Sydney.</p>
      </div>
      <a className="studio-action" href="/pages/wholesale">Explore bulk printing <span aria-hidden="true">↗</span></a>
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }}/>
  </main>;
}
