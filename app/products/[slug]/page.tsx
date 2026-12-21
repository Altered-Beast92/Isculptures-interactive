import RelatedProducts from '../related-products';
import SculptureStudy from '../../components/sculpture-study';
import { notFound } from 'next/navigation';
import { products, getProduct, etsyUrl, etsyListingUrl, priceRange, aud } from '../../../content/products';
import { testimonials } from '../../../content/testimonials';
import { SOURCE_LABELS } from '../../../content/types';
import media from '../../../content/product-media.json';
import { CONTACT, SITE_URL, pageMetadata } from '../../../lib/site';
import { reviewSchema, productRating } from '../../../lib/reviews';
import Breadcrumbs from '../../components/breadcrumbs';
import PhotoGallery, { GalleryPhoto } from '../../components/photo-gallery';
import { productDetails } from '../../../content/product-details';
import { guides } from '../../../content/guides';

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const meta = pageMetadata(product.searchTitle ?? product.title, product.summary, '/products/' + slug);
  const photo = media[product.slug as keyof typeof media][0];
  const images = [{ url: SITE_URL + photo.src, width: photo.width, height: photo.height, alt: photo.alt }];
  return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const photos = media[slug as keyof typeof media];
  const { low, high } = priceRange(product);
  const hasBoxing = product.sizes.some(size => size.label.includes('boxed'));
  const reviews = (product.reviews ?? []).flatMap(id => testimonials.filter(review => review.id === id));
  const rating = productRating(reviews);
  const buy = etsyUrl(product);
  // Schema names the canonical listing; the visible links carry the campaign tags.
  const canonicalBuy = etsyListingUrl(product);
  const enquiry = '/enquiry?route=' + product.enquiryRoute;
  // Piece-specific detail and the most useful guide. A guide slug that doesn't exist fails the build.
  const about = productDetails[slug];
  const guide = about?.guide ? guides.find(item => item.slug === about.guide) : undefined;
  if (about?.guide && !guide) throw new Error('Unknown guide ' + about.guide + ' for product ' + slug);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': SITE_URL + '/products/' + slug + '#product',
    name: product.title,
    description: product.summary,
    image: photos.map(photo => SITE_URL + photo.src),
    brand: { '@type': 'Brand', name: CONTACT.name },
    manufacturer: { '@id': SITE_URL + '/#organisation' },
    material: 'PLA',
    // An AggregateOffer covers the size range, because every size is a separate variant
    // on the listing this page links to. A piece sold at one price is a plain Offer:
    // an AggregateOffer whose low and high match is a weaker signal than a real price.
    offers: low === high
      ? { '@type': 'Offer', priceCurrency: 'AUD', price: low, availability: 'https://schema.org/InStock', url: canonicalBuy, seller: { '@id': SITE_URL + '/#organisation' } }
      : {
          '@type': 'AggregateOffer',
          priceCurrency: 'AUD',
          lowPrice: low,
          highPrice: high,
          offerCount: product.sizes.length,
          availability: 'https://schema.org/InStock',
          url: canonicalBuy,
          seller: { '@id': SITE_URL + '/#organisation' },
        },
    ...(rating ? { aggregateRating: rating, review: reviews.map(reviewSchema) } : {}),
  };

  return <main id="main-content" className="document-page product-page">
    <PhotoGallery title={product.title} photos={photos}><article>
    <Breadcrumbs items={[{ name: 'Products', path: '/products' }, { name: product.title, path: '/products/' + slug }]}/>

    <header className="service-hero">
      <div>
        <p className="section-tag">{product.bulkFirst ? 'FAVOURS & BONBONNIERE' : 'STATUES & ICONS'}</p>
        <h1>{product.title}</h1>
        <p className="document-lede">{product.intro}</p>
        <p className="product-price">{aud(low)}{low !== high && <><span>{` – ${aud(high)}`}</span> <small>{product.soldAsSet ? (hasBoxing ? 'depending on set and packaging' : 'depending on set size') : 'depending on size'}</small></>}</p>
        <div className="product-actions">
          {product.bulkFirst
            ? <>
                <a className="primary" href={enquiry}>Order for your event <span aria-hidden="true">↗</span></a>
                <a className="secondary" href={buy} target="_blank" rel="noopener">Buy on Etsy ↗</a>
              </>
            : <>
                <a className="primary" href={buy} target="_blank" rel="noopener">Buy on Etsy <span aria-hidden="true">↗</span></a>
                <a className="secondary" href={enquiry}>Bulk order for an event or parish ↗</a>
              </>}
        </div>
        <p className="product-note">Printed to order in our Sydney studio and delivered Australia-wide.</p>
      </div>
      <figure className="product-hero-image">
        <GalleryPhoto index={0} sizes="(max-width: 900px) 88vw, (max-width: 1380px) 37vw, 475px"/>
      </figure>
    </header>

    {slug === 'saint-michael-statue' && <SculptureStudy/>}

    {about && <section className="product-about">
      <h2>About this piece</h2>
      {about.details.map(text => <p key={text}>{text}</p>)}
      {slug === 'st-gabriel-icon-bonbonniere' && <p className="product-guide">
        Looking for a different archangel? <a href="/products/saint-michael-the-archangel-defender-of-faith-icon">See the Saint Michael icon →</a>
      </p>}
      {slug === 'saint-michael-the-archangel-defender-of-faith-icon' && <p className="product-guide">
        Looking for Saint Michael bonbonniere? Ask about the 15 cm icon in sets of five, with or without boxes.
        {' '}<a href="/pages/bonbonniere-custom">Plan a baptism or Communion order →</a>
      </p>}
      {guide && <p className="product-guide">Read our guide: <a href={'/guides/' + guide.slug}>{guide.title} →</a></p>}
    </section>}

    <section className="product-options">
      <div>
        {/* A piece made in one size only gets a plain price line: a two-column table
            with a single row reads as though options are missing. */}
        {product.sizes.length > 1 ? <>
          <h2>{product.soldAsSet ? 'Options and set prices' : 'Sizes and prices'}</h2>
          <table className="product-sizes">
            <thead><tr><th scope="col">{product.soldAsSet ? 'Option' : 'Size'}</th><th scope="col">Price</th></tr></thead>
            <tbody>{product.sizes.map(size => <tr key={size.label}><th scope="row">{size.label}</th><td>{aud(size.price)}</td></tr>)}</tbody>
          </table>
        </> : <>
          <h2>Price</h2>
          <p className="product-single-price">{aud(product.sizes[0].price)} <small>{product.sizes[0].label}</small></p>
        </>}
        <p className="product-note">Prices are per {product.soldAsSet ? 'set' : 'piece'} as listed on Etsy. For a custom batch, ask us for a quote.</p>
      </div>
      <div>
        <h2>Finishes</h2>
        <ul className="product-colours">{product.colours.map(colour => <li key={colour}>{colour}</li>)}</ul>
        {product.finishes && <>
          <h3>Ribbon colours</h3>
          <ul className="product-colours">{product.finishes.map(finish => <li key={finish}>{finish}</li>)}</ul>
        </>}
      </div>
    </section>

    {photos.length > 1 && <section className="product-gallery">
      <h2>More photographs</h2>
      <div className="product-gallery-grid">{photos.slice(1).map((photo, i) =>
        <GalleryPhoto key={photo.src} index={i + 1} sizes="(max-width: 730px) 88vw, (max-width: 1100px) 44vw, 402px"/>
      )}</div>
    </section>}

    {reviews.length > 0 && <section className="product-reviews">
      <h2>What customers said about this piece</h2>
      <div className="testimonial-grid">{reviews.map(review => <figure className="testimonial-card" key={review.id}>
        <div className="testimonial-rating" role="img" aria-label={`${review.rating} out of 5 stars`}><span aria-hidden="true">★★★★★</span></div>
        <blockquote>“{review.quote}”</blockquote>
        <figcaption><strong>{review.author}</strong><small>{SOURCE_LABELS[review.source]}</small></figcaption>
      </figure>)}</div>
    </section>}

    <RelatedProducts slug={slug}/>
    <section className="product-enquiry">
      <h2>Ordering more than one?</h2>
      <p>Tell us your quantity and delivery date. We can compare two batch sizes and confirm any extra costs for individual names, packaging, ribbon and delivery.</p>
      <div className="portfolio-actions">
        <a className="primary" href={enquiry}>Get a bulk quote ↗</a>
        <a href={'tel:' + CONTACT.tel}>Or call {CONTACT.phone}</a>
      </div>
    </section>

  </article></PhotoGallery>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}/></main>;
}
