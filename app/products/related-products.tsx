import { getProduct } from '../../content/products';
import { priceLabel, productPhoto, setLabel } from '../../lib/guides';

// Keep comparisons small and specific to the choice a shopper is making.
const comparisons = [
  ['Saint Charbel poses', 'saint-charbel-statue', 'saint-charbel'],
  ['Saint Michael in relief or in the round', 'saint-michael-statue', 'saint-michael-the-archangel-defender-of-faith-icon'],
  ['Statues for a home altar', 'jesus-christ-sacred-heart', 'immaculate-mary-statue', 'saint-anthony-of-padua-statue'],
  ['Saints for a parish display', 'saint-dominic-de-guzman-statue', 'saint-peter-keeper-of-keys', 'saint-arnold-janssen-statue'],
  ['Relief icons of saints', 'saint-george-the-victorious', 'saint-nicholas-the-wonderworker', 'saint-paisios'],
  ['Icons for a prayer corner', 'saint-joseph-icon', 'divine-jesus-christ-icon', 'virgin-mary-and-jesus-icon'],
  ['Icon favours in sets of five', 'st-gabriel-icon-bonbonniere', 'pantocrator-icon-bonbonniere', 'saint-elias-icon-bonbonniere'],
  ['Baptism gifts and favours', 'christening-coaster-bonbonniere', 'orthodox-cross-car-hanger'],
  ['Personalised table gifts', 'first-tooth-favour-tag', 'personalised-rose-sculpture', 'personalised-christmas-tree'],
];

export default function RelatedProducts({ slug }: { slug: string }) {
  const group = comparisons.find(([, ...members]) => members.includes(slug));
  if (!group) return null;
  const [title, ...members] = group;
  return <section className="product-about">
    <p className="section-tag">COMPARE OPTIONS</p>
    <h2>{title}</h2>
    <div className="related-pieces">{members.filter(id => id !== slug).map(id => {
      const item = getProduct(id);
      if (!item) throw new Error('Unknown related product ' + id);
      const photo = productPhoto(id);
      return <a key={id} href={'/products/' + id}>
        <img src={photo.smallSrc} alt="" width={88} height={100} loading="lazy"/>
        <span>{item.title} <span aria-hidden="true">→</span>
          <small>{priceLabel(item)} · {setLabel(item) || 'per piece'}</small>
        </span>
      </a>;
    })}</div>
  </section>;
}
