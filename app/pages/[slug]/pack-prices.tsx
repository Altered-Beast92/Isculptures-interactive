import { aud, getProduct } from '../../../content/products';
import styles from './landing.module.css';

const comparisons = {
  wholesale: {
    slug: 'first-tooth-favour-tag', title: 'First tooth tags', unit: 'tag',
    detail: 'These two-colour tags come in sets from five. For your own shape or logo, request a custom run from ten pieces.',
  },
  'wedding-bonbonniere': {
    slug: 'personalised-rose-sculpture', title: 'Personalised roses', unit: 'rose',
    detail: 'Count one per guest for individual names or one per couple for shared wording. Each boxed rose comes in a clear box with ribbon.',
  },
  'bonbonniere-custom': {
    slug: 'christening-coaster-bonbonniere', title: 'Christening coasters', unit: 'coaster',
    detail: 'Compare sets of the same 10 cm cross and dove coaster. Count one per household or one per guest, then allow for any spares.',
  },
};

export function hasPackPrices(slug: string): slug is keyof typeof comparisons {
  return Object.hasOwn(comparisons, slug);
}

export default function PackPrices({ service }: { service: keyof typeof comparisons }) {
  const { slug, title, unit, detail } = comparisons[service];
  const product = getProduct(slug);
  if (!product?.soldAsSet) throw new Error('Missing pack prices for ' + slug);
  // Use the same prices as the product page. Fail the export if the format changes.
  const sets = new Map<number, { plain?: number; boxed?: number }>();
  for (const size of product.sizes) {
    const match = /^Set of (\d+)(?:, (boxed|no box))?$/.exec(size.label);
    if (!match || Number(match[1]) < 1) throw new Error('Unknown set size for ' + slug);
    const count = Number(match[1]);
    const row = sets.get(count) ?? {};
    const key = match[2] === 'boxed' ? 'boxed' : 'plain';
    if (row[key] !== undefined) throw new Error('Duplicate pack price for ' + slug);
    row[key] = size.price;
    sets.set(count, row);
  }
  const packaging = [...sets.values()].some(row => row.boxed !== undefined);
  const ten = sets.get(10)?.plain;
  const fifty = sets.get(50)?.plain;
  const amount = (total: number, count: number) => <td>{aud(total)}<small>{aud(Number((total / count).toFixed(2)))} per {unit}</small></td>;
  return <section className={styles.pack} id="pack-prices" aria-labelledby="pack-title">
    <div>
      <p className={styles.eyebrow}>Catalogue pricing</p>
      <h2 id="pack-title">{title}</h2>
      <p>{detail}</p>
      {service === 'wholesale' && ten && fifty && fifty < 5 * ten && <p>
        For 50 tags, one set of 50 costs {aud(fifty)}. Five sets of 10 cost {aud(5 * ten)}.
        Choosing the larger set saves {aud(5 * ten - fifty)} before delivery.
      </p>}
      <a className={styles.profile} href={'/products/' + slug}>View {title.toLowerCase()} and colours <span aria-hidden="true">→</span></a>
    </div>
    <div>
      <table aria-labelledby="pack-title">
        <thead><tr><th scope="col">Pieces</th><th scope="col">{packaging ? 'Unboxed' : 'Set price'}</th>
          <th scope="col">{packaging ? 'Boxed' : 'Per tag'}</th></tr></thead>
        <tbody>{[...sets].map(([count, { plain, boxed }]) => {
          if (plain === undefined || (packaging && boxed === undefined)) throw new Error('Incomplete pricing for ' + slug);
          return <tr key={count}><th scope="row">{count}</th>
            {boxed !== undefined ? <>{amount(plain, count)}{amount(boxed, count)}</>
              : <><td>{aud(plain)}</td><td>AU${(plain / count).toFixed(2)}</td></>}
          </tr>;
        })}</tbody>
      </table>
      <p>We’ll confirm delivery costs separately. <a href="#quote">Ask for a custom quote ↑</a></p>
    </div>
  </section>;
}
