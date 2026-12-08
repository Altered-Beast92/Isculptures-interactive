import { notFound } from 'next/navigation';
import { services } from '../../../content/services';
import { projects } from '../../../content/projects';
import { guides } from '../../../content/guides';
import { testimonials } from '../../../content/testimonials';
import { SOURCE_LABELS } from '../../../content/types';
import workMedia from '../../../content/work-media.json';
import productMedia from '../../../content/product-media.json';
import { CONTACT, SITE_URL, pageMetadata } from '../../../lib/site';
import { typeForRoute, type EnquiryRoute } from '../../../lib/enquiry';
import { reviewedBusiness } from '../../../lib/reviews';
import Breadcrumbs from '../../components/breadcrumbs';
import WorkGrid from '../../components/work-grid';
import ExampleGrid from '../../components/example-grid';
import GuideGrid from '../../components/guide-grid';
import MockupNote from '../../components/mockup-note';
import EnquiryForm from '../../components/enquiry-form';
import PhoneFold from '../../components/phone-fold';
export const dynamicParams = false;
export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const service = services.find(item => item.slug === slug);
  return service ? pageMetadata(service.title, service.description, '/pages/' + slug) : {};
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
  // The pages Google Ads sends visitors to: the photo comes straight after the heading and a short quote
  // form follows the examples, so a phone shows the piece and a way to ask about it without a long scroll.
  const landing = !!service.quote;
  const heading = service.heading ?? service.title;
  const route = (service.route ?? 'bulk') as EnquiryRoute;
  const enquiry = '/enquiry' + (landing ? '?type=' + typeForRoute(route) : service.route ? '?route=' + service.route : '');
  // Content lists slugs and ids in display order, so keep that order rather than the source arrays'.
  const work = (service.work ?? []).flatMap(item => projects.filter(project => project.slug === item));
  const reviews = (service.reviews ?? []).flatMap(item => testimonials.filter(review => review.id === item));
  const related = guides.filter(guide => guide.service === slug);
  const photo = service.hero && heroPhoto(service.hero);
  const covers = Object.fromEntries(Object.entries(service.guideCovers ?? {}).map(([guide, cover]) => [guide, heroPhoto(cover)]));
  const schema = {
    '@context': 'https://schema.org',
    '@type': about ? 'AboutPage' : 'Service',
    '@id': SITE_URL + '/pages/' + slug + (about ? '#about' : '#service'),
    url: SITE_URL + '/pages/' + slug, name: service.title, description: service.description,
    ...(about
      ? { about: { '@id': SITE_URL + '/#organisation' } }
      : { serviceType: service.eyebrow, provider: { '@id': SITE_URL + '/#organisation', name: CONTACT.name }, areaServed: { '@type': 'Country', name: 'Australia' } }),
  };
  const glance = (service.facts || service.highlights) && <div className="service-glance"><p className="section-tag">QUICK FACTS</p>
    {service.highlights && <ul className="service-glance-key">{service.highlights.map(item => <li key={item}>{item}</li>)}</ul>}
    {service.facts && service.facts.length > 0 && <dl>{service.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.href ? <a href={fact.href}>{fact.value}</a> : fact.value}</dd></div>)}</dl>}
  </div>;
  const more = <>
    {related.length > 0 && <GuideGrid items={related} covers={covers}/>}
    <ul className="service-links">{services.filter(item => item.slug !== slug && item.slug !== 'about').map(item => <li key={item.slug}><a href={'/pages/' + item.slug}><span className="section-tag">{item.eyebrow}</span><b>{item.title}</b><span aria-hidden="true">→</span></a></li>)}</ul>
  </>;
  const moreTitle = related.length > 0 ? 'Guides and other services' : 'Our services';
  return <main id="main-content" className={'document-page service-page' + (landing ? ' is-landing' : '')}><article>
    <Breadcrumbs items={[...(about ? [] : [{ name: 'Services', path: '/services' }]), { name: heading, path: '/pages/' + slug }]}/>

    {landing && photo ? <header className="service-hero is-landing">
      <div className="service-hero-copy">
        <p className="section-tag">{service.eyebrow}</p><h1>{heading}</h1>
        {service.crossLink && <p className="service-crosslink"><a href={service.crossLink.href}>{service.crossLink.text} <span aria-hidden="true">→</span></a></p>}
      </div>
      <figure className="service-hero-photo">
        <img src={photo.src} srcSet={`${photo.smallSrc} ${photo.smallWidth}w, ${photo.src} ${photo.width}w`} sizes="(max-width: 900px) 92vw, 38vw" alt={photo.alt} width={photo.width} height={photo.height} fetchPriority="high" style={service.hero?.position ? { objectPosition: service.hero.position } : undefined}/>
        <figcaption><a href={service.hero!.href}>{service.hero!.caption} <span aria-hidden="true">↗</span></a></figcaption>
      </figure>
      <div className="service-actions"><a className="primary" href={enquiry}>{service.cta} <span aria-hidden="true">↗</span></a><a href={'tel:' + CONTACT.tel}>Or call {CONTACT.phone}</a></div>
      <div className="service-hero-body"><p className="document-lede">{service.intro}</p><MockupNote href="/enquiry?type=idea"/></div>
      {glance}
    </header> : <header className="service-hero">
      <div>
        <p className="section-tag">{service.eyebrow}</p><h1>{heading}</h1><p className="document-lede">{service.intro}</p>
        <div className="service-actions"><a className="primary" href={enquiry}>{service.cta} <span aria-hidden="true">↗</span></a>{!about && <a href={'tel:' + CONTACT.tel}>Or call {CONTACT.phone}</a>}</div>
        <MockupNote/>
      </div>
      {glance}
    </header>}

    {service.examples ? <section className="service-band service-work" aria-labelledby="service-work-title">
      <div className="service-band-head"><div><p className="section-tag">OUR WORK</p><h2 id="service-work-title">Examples of our work</h2></div><a href="/work">See all our work →</a></div>
      <ExampleGrid items={service.examples}/>
    </section> : work.length > 0 && <section className="service-band service-work" aria-labelledby="service-work-title">
      <div className="service-band-head"><div><p className="section-tag">OUR WORK</p><h2 id="service-work-title">Examples of our work</h2></div><a href="/work">See all our work →</a></div>
      <WorkGrid items={work}/>
    </section>}

    {service.quote && <section className="service-quote" id="quote" aria-labelledby="service-quote-title">
      <div className="service-quote-intro">
        <p className="section-tag">GET A QUOTE</p><h2 id="service-quote-title">{service.quote.heading}</h2><p>{service.quote.text}</p>
        <p className="service-quote-call">Prefer to talk? <a href={'tel:' + CONTACT.tel}>Call {CONTACT.phone}</a></p>
      </div>
      <div className="service-quote-form">
        <EnquiryForm quick={{ route, prompt: service.quote.prompt, dateLabel: service.quote.dateLabel, quantityLabel: service.quote.quantityLabel }}/>
        <noscript><p>Please enable JavaScript to use this form, or email <a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>.</p></noscript>
      </div>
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

    {landing
      ? <PhoneFold className="service-band service-more" summary={<summary className="service-band-head"><div><p className="section-tag">MORE</p><h2 id="service-next-title">{moreTitle}</h2></div><span className="service-more-toggle" aria-hidden="true"/></summary>}>{more}</PhoneFold>
      : <section className="service-band" aria-labelledby="service-next-title">
        <div className="service-band-head"><div><p className="section-tag">MORE</p><h2 id="service-next-title">{moreTitle}</h2></div></div>
        {more}
      </section>}

    <section className="service-cta">
      <div><p className="section-tag">{about ? 'CONTACT' : 'GET A QUOTE'}</p><h2>{about ? 'Get in touch.' : 'Tell us what you need.'}</h2><p>Send what you know so far, like the quantity, size, finish and when you need it. We’ll get back to you with pricing and timing.</p></div>
      <div className="service-cta-actions"><a className="primary" href={enquiry}>{service.cta} <span aria-hidden="true">↗</span></a><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a><a href={'tel:' + CONTACT.tel}>{CONTACT.phone}</a></div>
    </section>
  </article><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reviews.length ? [schema, reviewedBusiness(reviews)] : schema).replace(/</g, '\\u003c') }}/></main>;
}
