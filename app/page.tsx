import OccasionHero from './components/occasion-hero';
import { featuredTestimonials } from '../content/testimonials';
import { reviewedBusiness } from '../lib/reviews';
import { guidesByUpdated, productPhoto } from '../lib/guides';
import { getProduct } from '../content/products';
import { SOURCE_LABELS } from '../content/types';
import { CONTACT, SITE_URL, GBP_URL } from '../lib/site';
import StudioRange from './components/studio-range';
import SetPrices from './components/set-prices';
import MaterialsExplorer from './components/materials-explorer';
import styles from './homepage.module.css';


const faqs = [
  { q: 'How many pieces can I order?', a: 'Custom batches start at 10 pieces. For a single statue or icon, browse the collection and choose your size and finish on Etsy.' },
  { q: 'How is the price worked out?', a: 'Size, quantity, colours, design work and packaging all affect your quote. Send two quantities if you’d like to compare the price per piece.' },
  { q: 'Do I need a 3D file?', a: 'No. A sketch, a photo or a description with rough dimensions is enough to begin. If you have a file, we accept STL, OBJ and 3MF.' },
  { q: 'Can you print in colour?', a: 'Yes. Colour printing is optional. Send your brand colours or a reference image and we’ll discuss the options for your design.' },
  { q: 'Can I see the design before I order?', a: 'Yes. A free design mockup comes with your quote. We’ll check names, details and colours with you before printing.' },
  { q: 'Can I reorder the same design?', a: 'Yes. Let us know the quantity per batch and your delivery schedule. We can plan repeat supply around your business or event calendar.' },
  { q: 'Do you deliver across Australia?', a: 'Yes. We print in Sydney and quote freight against your order and postcode. Let us know when you need the pieces in hand so we can check timing.' },
];

// The same catalogue prices as the product page. A changed label format fails the build.
const tagSets = getProduct('first-tooth-favour-tag')!.sizes.map(size => {
  const count = Number(/^Set of (\d+)$/.exec(size.label)?.[1]);
  if (!count) throw new Error('Unknown first tooth tag set size: ' + size.label);
  return { count, total: size.price };
});

export default function Home() {
  const reviews = featuredTestimonials();
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': SITE_URL + '/#faq', mainEntity: faqs.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) };
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE_URL + '/#website', url: SITE_URL + '/', name: CONTACT.name, alternateName: 'iSculptures', inLanguage: 'en-AU', publisher: { '@id': SITE_URL + '/#organisation' } };
  return <main id="main-content" className={styles.home}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([website, faqSchema, reviewedBusiness(reviews)]).replace(/</g, '\\u003c') }}/>
    <div id="top"><OccasionHero/></div>
    <section id="occasions" className={styles.paper}>
      <div className={styles.eyebrow} id="events">Studio services</div>
      <div className={styles.row} id="work"><h2>What can we <em>make?</em></h2><a href="/work">See our work ↗</a></div>
      <StudioRange collection="home"/>
      <div className={styles.trade} id="b2b" data-reveal>
        <div>
          <div className={styles.eyebrow}>Businesses &amp; retailers</div>
          <h2>One design, <em>any quantity.</em></h2>
          <p>Larger batches can bring down the price per piece, as our first tooth tags show. Custom runs start at 10 pieces. Tell us two quantities and we’ll price both for your design.</p>
          <div className={styles.routes}><a className="studio-action" href="/pages/wholesale#quote">Compare two quantities <span aria-hidden="true">↗</span></a><a href="/pages/wholesale">Bulk &amp; wholesale orders ↗</a></div>
        </div>
        <SetPrices href="/products/first-tooth-favour-tag" photo={productPhoto('first-tooth-favour-tag')} sets={tagSets}/>
      </div>
    </section>
    {/* Preserve the old section link in existing previews and bookmarks. */}
    <div id="statues"><MaterialsExplorer/></div>
    <section id="testimonials" className={styles.paper}>
      <div className={styles.row}><h2>Customer <em>reviews.</em></h2>{GBP_URL && <a href={GBP_URL} target="_blank" rel="noopener">Google reviews ↗</a>}</div>
      <div className={styles.reviews}>
        {reviews.map(review => <figure key={review.id} data-reveal>
          <span aria-label={review.rating+' out of 5 stars'}>★★★★★</span>
          <blockquote>“{review.quote}”</blockquote>
          <figcaption>{review.author} · {SOURCE_LABELS[review.source]}</figcaption>
        </figure>)}
      </div>
      <div id="blog" data-reveal className={styles.reading}>
        <div className={styles.row}><h2>Studio <em>guides.</em></h2><a href="/guides">All guides ↗</a></div>
        {guidesByUpdated().slice(0,3).map(g=><a href={'/guides/'+g.slug} key={g.slug}>{g.title}<span aria-hidden="true">↗</span></a>)}
      </div>
    </section>
    <section className={styles.order} id="process" data-reveal>
      <div><div className={styles.eyebrow}>How to order</div><h2>What are you <em>planning?</em></h2>
        <p>Send your idea, quantity and date. We’ll confirm pricing and timing with a free design mockup before you approve the print.</p>
        <div className={styles.routes}><a className="studio-action" href="/enquiry">Get a quote <span>↗</span></a><a href={'tel:'+CONTACT.tel}>Call {CONTACT.phone}</a></div>
        <a className={styles.file} href="/enquiry?route=file">Upload a 3D file ↗</a>
      </div>
      <div className={styles.faq} id="faq">{faqs.map(item=><details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
    </section>
  </main>;
}
