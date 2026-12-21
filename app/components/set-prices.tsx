'use client';

import { useRef } from 'react';
import { useBatchScene } from './use-batch-scene';
import styles from './set-prices.module.css';

export type SetPrice = { count: number; total: number };
type Photo = { smallSrc: string; alt: string };

async function createTags(canvas: HTMLCanvasElement, count: number, signal: AbortSignal) {
  const [{ createBatchScene }, { tagDesign }] = await Promise.all([import('./batch-scene'), import('./tag-design')]);
  if (!signal.aborted) return createBatchScene(canvas, count, signal, tagDesign);
}

/** The first tooth tag in each catalogue set size, with that set's price and a photo of the real thing. */
export default function SetPrices({ href, photo, sets }: { href: string; photo: Photo; sets: SetPrice[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { quantity, live, choose } = useBatchScene(canvas, 10, createTags);
  const total = sets.find(set => set.count === quantity)!.total;
  return <figure className={styles.card} aria-label="First tooth tag set prices">
    <div className={styles.stage} role="img" aria-label={quantity + ' white first tooth tags with coloured trim'}>
      {!live && <img width={1024} height={768} loading="lazy" src={'/studio/tags-' + quantity + '.webp'} alt=""/>}
      <canvas ref={canvas} aria-hidden="true" hidden={!live}/>
      <span className={styles.tag}>3D preview</span>
      <span className={styles.amount} aria-hidden="true">× {quantity}</span>
    </div>
    <figcaption>
      <div className={styles.price} aria-live="polite">
        <div><b>First tooth favour tags</b><span>Set of {quantity} · AU${total}</span></div>
        <p><strong>AU${(total / quantity).toFixed(2)}</strong> per tag</p>
      </div>
      <div className={styles.controls} role="group" aria-label="Set size">
        {sets.map(set => <button type="button" key={set.count} aria-pressed={set.count === quantity}
          aria-label={'Set of ' + set.count} onClick={() => choose(set.count)}>{set.count}</button>)}
      </div>
      <a className={styles.real} href={href}>
        <img src={photo.smallSrc} alt={photo.alt} width={72} height={54} loading="lazy"/>
        <span><b>See the real tags →</b>Catalogue prices before delivery. Custom designs are quoted separately.</span>
      </a>
    </figcaption>
  </figure>;
}
