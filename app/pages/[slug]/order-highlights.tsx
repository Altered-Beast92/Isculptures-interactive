import type { Highlight } from '../../../content/services';
import styles from './landing.module.css';

const drawings: Record<Highlight['icon'], string> = {
  price: 'M4 5h13l14 14-12 12L4 16ZM13 11a2 2 0 1 0-4 0 2 2 0 1 0 4 0ZM11 22l9 9 11-11',
  layers: 'M2 11l16-8 16 8-16 8ZM2 18l16 8 16-8M2 25l16 8 16-8',
  time: 'M32 18a14 14 0 1 1-28 0 14 14 0 1 1 28 0ZM18 9v10l7 4M18 4v2M4 18h2M30 18h2M18 30v2',
  compare: 'M3 30h30M6 25V14h8v11ZM22 25V5h8v20ZM5 10l5-5 5 5',
  delivery: 'M3 22V7h18v18h-8M3 25h2M21 12h6l6 7v6h-3M22 25h1M22 19h11M13 26a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM31 26a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  sample: 'M18 2l14 8v16l-14 8-14-8V10ZM4 10l14 8 14-8M18 18v16M11 6l14 8v7',
  colour: 'M28 13a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM22 23a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM34 23a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z',
  approval: 'M13 6H6v26h24V6h-7M13 3h10v6H13ZM11 20l5 5 9-11',
  gift: 'M3 12h30v6H3ZM6 18v13h24V18M18 12v19M18 12C-4 12 12-8 18 12ZM18 12C40 12 24-8 18 12Z',
};

export default function OrderHighlights({ items }: { items: Highlight[] }) {
  return <ul className={styles.highlights}>
    {items.map(({ icon, label, value }) => <li key={label}>
      <svg viewBox="0 0 36 36" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d={drawings[icon]}/>
      </svg>
      <div><span>{label}</span><strong>{value}</strong></div>
    </li>)}
  </ul>;
}
