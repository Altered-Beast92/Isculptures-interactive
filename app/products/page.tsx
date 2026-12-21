import { products, priceRange, aud } from '../../content/products';
import media from '../../content/product-media.json';
import { SITE_URL, pageMetadata } from '../../lib/site';
import Breadcrumbs from '../components/breadcrumbs';

export const metadata = pageMetadata(
  'Statues, icons and bonbonniere',
  'Shop 3D printed statues, religious icons and personalised bonbonniere made in Sydney. View current prices and options, or ask about a custom batch.',
  '/products',
);

const shelf = [
  ['saint-charbel-statue', 'Saint Charbel, standing'],
  ['saint-charbel', 'Saint Charbel, seated'],
  ['jesus-christ-sacred-heart', 'Sacred Heart of Jesus'],
  ['immaculate-mary-statue', 'Immaculate Mary'],
  ['saint-dominic-de-guzman-statue', 'Saint Dominic'],
];
const heights = ['15cm', '20cm', '25cm', '30cm'];

export default function ProductsPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': SITE_URL + '/products#collection',
    url: SITE_URL + '/products',
    name: 'Statues, icons and bonbonniere',
    about: { '@id': SITE_URL + '/#organisation' },
    // A plain list of links, not Product nodes. Google reads every Product it finds as a
    // product snippet, and one with no offer or rating is invalid: listing the 24 pieces
    // as Products here put 24 errors in Search Console. Each product page carries the full
    // Product, with its price, on its own URL.
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({ '@type': 'ListItem', position: index + 1, url: SITE_URL + '/products/' + product.slug, name: product.title })),
    },
  };

  return <main id="main-content" className="document-page product-index"><article>
    <Breadcrumbs items={[{ name: 'Products', path: '/products' }]}/>
    <p className="section-tag">STATUES, ICONS &amp; BONBONNIERE</p>
    <h1>Pieces we make</h1>
    <p className="document-lede">Statues, icons and favours made in our Sydney studio. View sizes, colours and prices here, then buy on Etsy or ask us about a custom batch.</p>

    <details className="statue-prices">
      <summary>Compare statue prices by height</summary>
      <p>Measure the clear height of your shelf and leave space to lift the statue out. Prices below are per piece before delivery.</p>
      <table className="product-sizes">
        <thead><tr><th scope="col">Statue</th>{heights.map(height => <th scope="col" key={height}>{height}</th>)}</tr></thead>
        <tbody>{shelf.map(([slug, label]) => {
          const product = products.find(item => item.slug === slug);
          if (!product) throw new Error('Missing statue ' + slug);
          return <tr key={slug}>
            <th scope="row"><a href={'/products/' + slug}>{label}</a></th>
            {heights.map(height => {
              const option = product.sizes.find(item => item.label === height);
              return <td key={height}>{option ? aud(option.price) : '—'}</td>;
            })}
          </tr>;
        })}</tbody>
      </table>
    </details>

    <div className="product-grid">{products.map(product => {
      const photo = media[product.slug as keyof typeof media][0];
      const { low, high } = priceRange(product);
      return <a className="product-card" key={product.slug} href={'/products/' + product.slug}>
        <img src={photo.src} srcSet={`${photo.src.replace('.webp', '-small.webp')} ${photo.smallWidth}w, ${photo.src} ${photo.width}w`} sizes="(max-width: 700px) 88vw, 30vw" alt={photo.alt} width={photo.width} height={photo.height} loading="lazy"/>
        <div className="product-card-body">
          <h2>{product.title}</h2>
          <p>{product.summary}</p>
          <span className="product-card-price">{low === high ? aud(low) : `${aud(low)} – ${aud(high)}`}</span>
        </div>
      </a>;
    })}</div>

    <section className="product-enquiry">
      <h2>Ordering for an event?</h2>
      <p>For a custom batch, tell us which design you want, how many you need and the date of your event.</p>
      <div className="portfolio-actions">
        <a className="primary" href="/enquiry?route=bulk">Get a bulk quote ↗</a>
        <a href="/pages/bonbonniere-custom">Bonbonniere &amp; keepsakes →</a>
      </div>
    </section>
  </article><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}/></main>;
}
