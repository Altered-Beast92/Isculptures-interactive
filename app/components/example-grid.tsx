import { projects } from '../../content/projects';
import { products } from '../../content/products';
import { productPhoto } from '../../lib/guides';
import type { Service } from '../../content/services';

type Card = { href: string; title: string; summary: string; label?: string; photo: { src: string; alt?: string; width?: number; height?: number; smallWidth?: number } };

/** A landing page's examples: studio work and catalogue pieces in one row of cards, in the order the
 *  content lists them. A `todo` entry is a photo still to come, drawn as a marked placeholder in
 *  development and left out of every production build. A bad slug throws, so a typo fails the build. */
export default function ExampleGrid({ items }: { items: NonNullable<Service['examples']> }) {
  const cards = items.flatMap((item): (Card | { todo: string })[] => {
    if ('todo' in item) return process.env.NODE_ENV === 'development' ? [{ todo: item.todo }] : [];
    if ('work' in item) {
      const project = projects.find(entry => entry.slug === item.work);
      if (!project) throw new Error(`Unknown project "${item.work}" in a service's examples`);
      return [{ href: '/work/' + project.slug, title: project.title, summary: item.summary ?? project.summary, label: item.label, photo: project.images[0] }];
    }
    const product = products.find(entry => entry.slug === item.product);
    if (!product) throw new Error(`Unknown product "${item.product}" in a service's examples`);
    return [{ href: '/products/' + product.slug, title: product.title, summary: item.summary ?? product.summary, label: item.label, photo: productPhoto(product.slug) }];
  });
  return <div className="portfolio-grid example-grid">{cards.map(card => 'todo' in card
    ? <div key={card.todo} className="portfolio-card example-todo" role="note"><div><p className="section-tag">TODO · DEVELOPMENT ONLY</p><h3>{card.todo}</h3><p>Shown only in development until the photo is added. See the TODO in content/services.ts.</p></div></div>
    : <a className="portfolio-card" href={card.href} key={card.href}>
      <picture>
        <img src={card.photo.src} srcSet={card.photo.smallWidth && card.photo.width && card.photo.smallWidth < card.photo.width ? `${card.photo.src.replace('.webp', '-small.webp')} ${card.photo.smallWidth}w, ${card.photo.src} ${card.photo.width}w` : undefined} sizes="(max-width: 700px) 88vw, (max-width: 1000px) 44vw, 30vw" alt={card.photo.alt ?? card.title} width={card.photo.width} height={card.photo.height} loading="lazy"/>
      </picture>
      <div>{card.label && <p className="section-tag example-label">{card.label.toUpperCase()}</p>}<h3>{card.title} <span aria-hidden="true">↗</span></h3><p>{card.summary}</p></div>
    </a>)}</div>;
}
