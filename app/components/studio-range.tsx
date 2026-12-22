import media from '../../content/work-media.json';
import products from '../../content/product-media.json';
import styles from './studio-range.module.css';

const concept = (name: string, alt: string) => ({ src: '/studio/' + name + '.webp', width: 1440, smallWidth: 720, height: 1080, alt });

const pieces = {
  bulk: { href: '/pages/wholesale', title: 'Bulk & wholesale', description: 'Compare batch sizes for your brand or retail range.', photo: concept('wholesale', 'Rows of white tooth-shaped favour tags with coloured trim') },
  corporate: { href: '/pages/events-custom-gifts', title: 'Corporate gifts', description: 'Branded conference gifts, team keepsakes and event giveaways.', photo: concept('events-custom-gifts', 'Matching presentation boxes with branded keepsakes') },
  toys: { href: '/pages/custom-toy-making', title: 'Toys & collectibles', description: 'Designer toys, mascot figures and tabletop pieces from your original artwork.', photo: concept('custom-toy-making', 'Three space explorer figures in orange, ivory and teal') },
  awards: { href: '/pages/trophies-awards', title: 'Awards & trophies', description: 'Matching sets with your logo, a name and a category on each award.', photo: concept('trophies-awards', 'Three gold presentation trophies on green and gold bases') },
  wedding: { href: '/pages/wedding-bonbonniere', title: 'Wedding favours', description: 'Personalised bonbonniere, rose sculptures and heart-shaped gift boxes.', photo: media['gift-boxes'] },
  christening: { href: '/pages/bonbonniere-custom', title: 'Religious keepsakes', description: 'Personalised favours for christenings, baptisms and First Holy Communion.', photo: media['personalised-batch'] },
  sculptures: { href: '/work', title: 'Sculptures & souvenirs', description: 'Custom display pieces, miniature landmarks and product replicas for shops and launches.', photo: concept('character-pair', 'Two custom gold figurines with folded arms') },
  faith: { href: '/products', title: 'Statues & icons', description: 'Saint statues, crosses, devotional icons and boxed sets for parish and gift shops.', photo: media['commemorative-icons'] },
  seasonal: { href: '/guides/personalised-christmas-place-settings', title: 'Seasonal pieces', description: 'Personalised Christmas trees, table settings and gifts for the holiday season.', photo: products['personalised-christmas-tree'][0] },
  events: { href: '/work/personalised-favour-tags', title: 'Tags & keepsakes', description: 'Personalised favour tags and message plaques for baby showers and family milestones.', photo: media['personalised-favour-tags'] },
};

const { bulk, corporate, toys, awards, wedding, christening, sculptures, faith, seasonal, events } = pieces;
const collections = {
  home: [bulk, corporate, toys, awards, wedding, christening],
  wholesale: [sculptures, corporate, toys, awards, faith, seasonal, wedding, christening, events],
};

export default function StudioRange({ collection }: { collection: keyof typeof collections }) {
  return <div className={styles.grid} data-collection={collection}>
    {collections[collection].map(({ href, title, description, photo }) =>
      <a href={href} key={href} data-reveal>
        <div className={styles.photo}>
          <img src={photo.src} srcSet={photo.src.replace('.webp','-small.webp')+' '+photo.smallWidth+'w, '+photo.src+' '+photo.width+'w'}
            sizes="(max-width: 560px) 31vw, (max-width: 900px) 44vw, (max-width: 1780px) 29vw, 520px"
            width={photo.width} height={photo.height} loading="lazy" alt={photo.alt}/>
          {photo.src.startsWith('/studio/') && <span>{photo === awards.photo || photo === sculptures.photo ? 'AI visual' : 'Studio render'}</span>}
        </div>
        <div className={styles.caption}>
          <h3>{title}<span aria-hidden="true">↗</span></h3>
          <p>{description}</p>
        </div>
      </a>)}
  </div>;
}
