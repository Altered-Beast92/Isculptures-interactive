import { notFound } from 'next/navigation';
import { quickQuoteFor, services } from '../../../content/services';
import { projects } from '../../../content/projects';
import { guides } from '../../../content/guides';
import { testimonials } from '../../../content/testimonials';
import { SOURCE_LABELS } from '../../../content/types';
import workMedia from '../../../content/work-media.json';
import productMedia from '../../../content/product-media.json';
import { CONTACT, GBP_URL, SITE_URL, pageMetadata } from '../../../lib/site';
import { reviewedBusiness } from '../../../lib/reviews';
import Breadcrumbs from '../../components/breadcrumbs';
import WorkGrid from '../../components/work-grid';
import ExampleGrid from '../../components/example-grid';
import GuideGrid from '../../components/guide-grid';
import MockupNote from '../../components/mockup-note';
import EnquiryForm, { DetailedEnquiryLink } from '../../components/enquiry-form';
import StudioRange from '../../components/studio-range';
import BatchPreview from '../../components/batch-preview';
import PackPrices, { hasPackPrices } from './pack-prices';
import BatchBudget from './batch-budget';
import OrderHighlights from './order-highlights';
import styles from './landing.module.css';

export const dynamicParams = false;
export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }

const renders: Record<string, string> = {
  'trophies-awards': 'Three gold presentation trophies with green and gold bases',
  'custom-toy-making': 'Three designer astronaut collectibles in ivory, orange and teal',
  wholesale: 'Rows of white tooth-shaped favour tags with purple, pink, blue and gold trim',
  'ongoing-supply': 'A batch of matching fluted desk pieces in ivory and gold',
  'events-custom-gifts': 'Matching dark presentation boxes with a gold-rimmed ARC Forum logo disc',
};

const relatedServices: Record<string, string[]> = {
  'ongoing-supply': ['wholesale', 'custom-toy-making', 'events-custom-gifts'],
  'custom-toy-making': ['wholesale', 'ongoing-supply', 'events-custom-gifts'],
  'events-custom-gifts': ['trophies-awards', 'wholesale', 'custom-toy-making'],
  'trophies-awards': ['events-custom-gifts', 'ongoing-supply', 'wholesale'],
  'wedding-bonbonniere': ['bonbonniere-custom'],
  'bonbonniere-custom': ['wedding-bonbonniere'],
};

function servicePhoto(service: (typeof services)[number]) {
  const { slug, hero } = service;
  if (renders[slug]) return {
    src: '/studio/' + slug + '.webp', width: 1440, height: 1080,
    smallSrc: '/studio/' + slug + '-small.webp', smallWidth: 720,
    alt: (slug === 'trophies-awards' ? 'AI studio visualisation. ' : 'Studio render. ') + renders[slug],
  };
  return hero && heroPhoto(hero);
}

function serviceHeading(heading: string) {
  const split = heading.search(/ (?:3D printing|bonbonniere)$/);
  const emphasis = split > 0 ? split : heading.lastIndexOf(' & ');
  return emphasis > 0 ? <>{heading.slice(0, emphasis)} <em>{heading.slice(emphasis + 1)}</em></> : heading;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const service = services.find(item => item.slug === slug);
  if (!service) return {};
  const meta = pageMetadata(service.title, service.description, '/pages/' + slug);
  const photo = servicePhoto(service);
  if (!photo) return meta;
  const images = [{ url: SITE_URL + photo.src, width: photo.width, height: photo.height, alt: photo.alt }];
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images } };
}
type RawPhoto = { src: string; alt: string; width: number; height: number; smallWidth: number };
/** The landing hero's photo, from the same media files as the work and product pages. Throws on a bad key. */
function heroPhoto(hero: { source: 'work' | 'product'; key: string; alt?: string }) {
  const raw = hero.source === 'work' ? (workMedia as Record<string, RawPhoto>)[hero.key] : (productMedia as Record<string, RawPhoto[]>)[hero.key]?.[0];
  if (!raw) throw new Error(`No hero photo for ${hero.source} "${hero.key}"`);
  return { ...raw, alt: hero.alt ?? raw.alt, smallSrc: raw.src.replace('.webp', '-small.webp') };
}
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const service = services.find(item => item.slug === slug);
  if (!service) notFound();
  const about = slug === 'about';
  const heading = service.heading ?? service.title;
  const quick = quickQuoteFor(service);
  const enquiry = '/enquiry' + (service.route ? '?route=' + service.route : '');
  // Content lists slugs and ids in display order, so keep that order rather than the source arrays'.
  const work = (service.work ?? []).flatMap(item => projects.filter(project => project.slug === item));
  const reviews = (service.reviews ?? []).flatMap(item => testimonials.filter(review => review.id === item));
  const related = guides.filter(guide => guide.service === slug);
  const photo = servicePhoto(service);
  const schema = {
    '@context': 'https://schema.org',
    '@type': about ? 'AboutPage' : 'Service',
    '@id': SITE_URL + '/pages/' + slug + (about ? '#about' : '#service'),
    url: SITE_URL + '/pages/' + slug, name: service.title, description: service.description,
    ...(photo && { image: SITE_URL + photo.src }),
    ...(about
      ? { about: { '@id': SITE_URL + '/#organisation' } }
      : { serviceType: heading, provider: { '@id': SITE_URL + '/#organisation', name: CONTACT.name }, areaServed: { '@type': 'Country', name: 'Australia' } }),
  };
  const jsonLd = <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reviews.length ? [schema, reviewedBusiness(reviews)] : schema).replace(/</g, '\\u003c') }}/>;

  if (quick && service.quote && photo) {
    const quote = service.quote;
    const examples = service.examples?.filter(item => !('todo' in item) && item.label !== 'For a church wedding');
    const next = (relatedServices[slug] ?? []).flatMap(key => services.filter(item => item.slug === key));
    const links = [
      ...related.map(item => ({ href: '/guides/' + item.slug, title: item.title })),
      ...next.map(item => ({ href: '/pages/' + item.slug, title: item.heading ?? item.title })),
    ];
    // The design enquiry for custom toys keeps its own invitation and mockup note.
    const offer = quick.route === 'supply' || quick.route === 'bulk';
    return <main id="main-content" className={offer ? `${styles.page} ${styles.offer}` : styles.page}>
      <article>
        <header className={styles.hero}>
          <div className={styles.frame}>
            <Breadcrumbs items={[{ name: 'Services', path: '/services' }, { name: heading, path: '/pages/' + slug }]}/>
            <div className={styles.lead}>
              <div className={styles.headline}>
                <p className={styles.eyebrow}>Made in Sydney · Australia-wide delivery</p>
                <h1>{serviceHeading(heading)}</h1>
              </div>
              <div className={styles.summary}>
                <p>{service.intro}</p>
                <div className={styles.actions}>
                  <a className={styles.button} href="#quote">{offer ? 'Get a free mockup and quote' : service.cta} <span aria-hidden="true">↓</span></a>
                  <a className={styles.phone} href={'tel:' + CONTACT.tel} aria-label={'Call ' + CONTACT.phone}>
                    {offer && <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                      <path d="M3 3h4l2 5-2 3q2 4 6 6l3-2 5 2v4C11 23 1 13 3 3Z"/>
                    </svg>}
                    Call <span>{CONTACT.phone}</span>
                  </a>
                </div>
                {service.crossLink && <a className={styles.crossLink} href={service.crossLink.href}>{service.crossLink.text} <span aria-hidden="true">{service.crossLink.href.startsWith('#') ? '↓' : '→'}</span></a>}
                {!offer && <p className={styles.mockup}>Free design mockup with your quote</p>}
              </div>
              <figure className={styles.feature}>
                <img src={photo.src} srcSet={`${photo.smallSrc} ${photo.smallWidth}w, ${photo.src} ${photo.width}w`}
                  sizes="(max-width: 800px) 88vw, (max-width: 1050px) calc(44.4vw - 16px), (max-width: 1780px) 44.4vw, 791px"
                  alt={photo.alt} width={photo.width} height={photo.height} fetchPriority="high"
                  style={service.hero?.position ? { objectPosition: service.hero.position } : undefined}/>
                {slug === 'trophies-awards' ? <figcaption><a href="/work/presentation-trophies">AI studio visualisation · See original photo <span aria-hidden="true">↗</span></a></figcaption>
                  : renders[slug] ? <figcaption className={styles.render}>Studio render</figcaption>
                  : service.hero && <figcaption><a href={service.hero.href}>{service.hero.caption} <span aria-hidden="true">↗</span></a></figcaption>}
              </figure>
            </div>
            {service.highlights && <OrderHighlights items={service.highlights}/>}
          </div>
        </header>

        <section className={styles.quote} id="quote" tabIndex={-1} aria-labelledby="service-quote-title">
          <div className={styles.frame}>
            <div className={styles.quoteIntro}>
              <p className={styles.eyebrow}>No 3D file needed</p>
              <h2 id="service-quote-title">{quote.heading}</h2>
              <p>{quote.text}</p>
              <DetailedEnquiryLink className={styles.detailed} route={quick.route} service={slug}/>
            </div>
            <div className={styles.form}>
              <EnquiryForm quick={quick}/>
              <noscript><p>Please enable JavaScript to use this form, or email <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>.</p></noscript>
            </div>
            <div className={styles.contact}>
              <a href={'tel:' + CONTACT.tel}>Call {CONTACT.phone}</a>
              <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>
            </div>
          </div>
        </section>

        <div className={styles.frame}>
          {slug === 'wholesale' && <div id="range">
            <BatchBudget/>
            <PackPrices service={slug}/>
            <section className={styles.range} aria-labelledby="range-title">
              <p className={styles.eyebrow}>The studio range</p>
              <div className={styles.rangeHead}>
                <h2 id="range-title">What we print <em>in bulk</em></h2>
                <a className={styles.profile} href="#quote">Quote a custom design <span aria-hidden="true">↑</span></a>
              </div>
              <StudioRange collection="wholesale"/>
              <div className={styles.reorder} id="batch" data-reveal>
                <div>
                  <p className={styles.eyebrow}>Batch preview</p>
                  <h3>How many pieces?</h3>
                  <p>Start with one design and preview it in sets of 10, 50 or 100. Custom batches start at 10. We can quote two quantities so you can compare the cost per piece.</p>
                  <a href="#quote">Compare quantities <span aria-hidden="true">↑</span></a>
                  <p>Restocking a range? Plan a pilot batch and regular deliveries around your sales calendar.</p>
                  <a href="/pages/ongoing-supply">Contract 3D printing <span aria-hidden="true">↗</span></a>
                </div>
                <BatchPreview/>
              </div>
            </section>
          </div>}
          {slug !== 'wholesale' && hasPackPrices(slug) && <PackPrices service={slug}/>}

          {service.facts && service.facts.length > 0 && <dl className={styles.facts}>{service.facts.map(fact =>
            <div key={fact.label} data-reveal><dt>{fact.label}</dt><dd>{fact.href ? <a href={fact.href}>{fact.value}</a> : fact.value}</dd></div>
          )}</dl>}

          {service.sections.length > 0 && <section className={styles.band} aria-labelledby="service-process-title">
            <p className={styles.eyebrow}>Our process</p>
            <h2 id="service-process-title">How it <em>works</em></h2>
            <ol className={styles.process}>{service.sections.map((section, index) =>
              <li key={section.title} data-reveal>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3>{section.title}</h3><p>{section.text}</p>
                {section.points && <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>}
              </li>
            )}</ol>
          </section>}

          {!examples?.length && work.length === 1 ? <section className={`${styles.split} ${styles.project}`} data-reveal aria-labelledby="service-work-title">
            <div>
              <p className={styles.eyebrow}>From the studio</p>
              <h2 id="service-work-title">{work[0].title}</h2>
              <p>{work[0].summary}</p>
              <a className={styles.profile} href={'/work/' + work[0].slug}>View the project <span aria-hidden="true">↗</span></a>
            </div>
            <img src={work[0].images[0].src} alt={work[0].images[0].alt || work[0].title} loading="lazy"
              width={work[0].images[0].width} height={work[0].images[0].height}/>
          </section> : ((examples?.length ?? 0) > 0 || work.length > 0) && <section className={styles.band} aria-labelledby="service-work-title">
            <p className={styles.eyebrow}>From the studio</p><h2 id="service-work-title">Recent <em>work</em></h2>
            {examples?.length ? <ExampleGrid items={examples}/> : <WorkGrid items={work}/>}
          </section>}

          {service.faq && <section className={styles.split} aria-labelledby="service-faq-title">
            <div><p className={styles.eyebrow}>Good to know</p><h2 id="service-faq-title">Common <em>questions</em></h2></div>
            <div className={styles.faq}>{service.faq.map(item =>
              <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p>
                {item.link && <p><a href={item.link.href}>{item.link.text} <span aria-hidden="true">→</span></a></p>}
              </details>
            )}</div>
          </section>}

          {reviews.length > 0 && <section className={styles.band} aria-labelledby="service-reviews-title">
            <p className={styles.eyebrow}>Reviews</p>
            <h2 id="service-reviews-title">What customers <em>say</em></h2>
            <div className={styles.reviews}>{reviews.map(review => <figure key={review.id}>
              {review.rating ? <span role="img" aria-label={review.rating + ' out of 5 stars'}>{'★'.repeat(review.rating)}</span> : null}
              <blockquote>{review.quote}</blockquote>
              <figcaption><strong>{review.author}</strong>{review.role && <span>{review.role}</span>}<small>{SOURCE_LABELS[review.source]}</small></figcaption>
            </figure>)}</div>
            <a className={styles.profile} href={GBP_URL} target="_blank" rel="noreferrer">Read our Google reviews <span aria-hidden="true">↗</span></a>
          </section>}

          {links.length > 0 && <section className={styles.split} aria-labelledby="service-next-title">
            <div><p className={styles.eyebrow}>More from the studio</p><h2 id="service-next-title">Explore <em>further</em></h2></div>
            <ul className={styles.links}>{links.map(link => <li key={link.href}>
              <a href={link.href}>{link.title} <span aria-hidden="true">↗</span></a>
            </li>)}</ul>
          </section>}

          <section className={styles.end}>
            <h2>Tell us about <em>your project</em></h2>
            <div className={styles.actions}><a className={styles.button} href="#quote">{service.cta} <span aria-hidden="true">↑</span></a><a className={styles.phone} href={'tel:' + CONTACT.tel}>Call {CONTACT.phone}</a></div>
          </section>
        </div>
      </article>
      {jsonLd}
    </main>;
  }

  const glance = (service.facts || service.highlights) && <div className="service-glance"><p className="section-tag">QUICK FACTS</p>
    {service.highlights && <ul className="service-glance-key">{service.highlights.map(item => <li key={item.label}>{item.label} · {item.value}</li>)}</ul>}
    {service.facts && service.facts.length > 0 && <dl>{service.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.href ? <a href={fact.href}>{fact.value}</a> : fact.value}</dd></div>)}</dl>}
  </div>;
  const covers = Object.fromEntries(Object.entries(service.guideCovers ?? {}).map(([guide, cover]) => [guide, heroPhoto(cover)]));
  const more = <>
    {related.length > 0 && <GuideGrid items={related} covers={covers}/>}
    <ul className="service-links">{services.filter(item => item.slug !== slug && item.slug !== 'about').map(item => <li key={item.slug}><a href={'/pages/' + item.slug}><span className="section-tag">{item.eyebrow}</span><b>{item.title}</b><span aria-hidden="true">→</span></a></li>)}</ul>
  </>;
  const moreTitle = related.length > 0 ? 'Guides and other services' : 'Our services';
  return <main id="main-content" className="document-page service-page"><article>
    <Breadcrumbs items={[...(about ? [] : [{ name: 'Services', path: '/services' }]), { name: heading, path: '/pages/' + slug }]}/>

    <header className="service-hero">
      <div>
        <p className="section-tag">{service.eyebrow}</p><h1>{heading}</h1><p className="document-lede">{service.intro}</p>
        <div className="service-actions"><a className="primary" href={enquiry}>{service.cta} <span aria-hidden="true">↗</span></a>{!about && <a href={'tel:' + CONTACT.tel}>Or call {CONTACT.phone}</a>}</div>
        <MockupNote/>
      </div>
      {glance}
    </header>

    {service.examples ? <section className="service-band service-work" aria-labelledby="service-work-title">
      <div className="service-band-head"><div><p className="section-tag">OUR WORK</p><h2 id="service-work-title">Examples of our work</h2></div><a href="/work">See all our work →</a></div>
      <ExampleGrid items={service.examples}/>
    </section> : work.length > 0 && <section className="service-band service-work" aria-labelledby="service-work-title">
      <div className="service-band-head"><div><p className="section-tag">OUR WORK</p><h2 id="service-work-title">Examples of our work</h2></div><a href="/work">See all our work →</a></div>
      <WorkGrid items={work}/>
    </section>}

    {service.faq ? <section className="service-band service-faq" aria-labelledby="service-faq-title">
      <div className="service-band-head"><div><p className="section-tag">GOOD TO KNOW</p><h2 id="service-faq-title">Common questions</h2></div></div>
      <div className="faq-list">{service.faq.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p>{item.link && <p><a href={item.link.href}>{item.link.text} <span aria-hidden="true">→</span></a></p>}</details>)}</div>
    </section> : service.sections.length > 0 && <section className="service-ledger" aria-labelledby="service-ledger-title">
      <div className="service-ledger-head"><p className="section-tag">{about ? 'HOW WE WORK' : 'GOOD TO KNOW'}</p><h2 id="service-ledger-title">{about ? 'Working with us' : 'Before you get in touch'}</h2></div>
      <ol>{service.sections.map((section, index) => <li key={section.title}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{section.title}</h3><p>{section.text}</p>{section.points && <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>}</div></li>)}</ol>
    </section>}

    {reviews.length > 0 && <section className="service-band" aria-labelledby="service-reviews-title">
      <div className="service-band-head"><div><p className="section-tag">REVIEWS</p><h2 id="service-reviews-title">What customers say</h2></div></div>
      <div className="service-reviews">{reviews.map(review => <figure key={review.id}>
        {review.rating ? <span className="service-review-rating" role="img" aria-label={review.rating + ' out of 5 stars'}>{'★'.repeat(review.rating)}</span> : null}
        <blockquote>{review.quote}</blockquote>
        <figcaption><strong>{review.author}</strong>{review.role && <span>{review.role}</span>}<small>{SOURCE_LABELS[review.source]}</small></figcaption>
      </figure>)}</div>
    </section>}

    <section className="service-band" aria-labelledby="service-next-title">
      <div className="service-band-head"><div><p className="section-tag">MORE</p><h2 id="service-next-title">{moreTitle}</h2></div></div>
      {more}
    </section>

    <section className="service-cta">
      <div><p className="section-tag">{about ? 'CONTACT' : 'GET A QUOTE'}</p><h2>{about ? 'Get in touch.' : 'Tell us what you need.'}</h2><p>Send what you know so far, like the quantity, size, finish and when you need it. We’ll get back to you with pricing and timing.</p></div>
      <div className="service-cta-actions"><a className="primary" href={enquiry}>{service.cta} <span aria-hidden="true">↗</span></a><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a><a href={'tel:' + CONTACT.tel}>{CONTACT.phone}</a></div>
    </section>
  </article>{jsonLd}</main>;
}
