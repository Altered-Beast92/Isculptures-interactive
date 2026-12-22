'use client';

import { useRef } from 'react';
import { createTags } from './create-tags';
import { useBatchScene } from './use-batch-scene';
import styles from './batch-preview.module.css';

const quantities = [1, 10, 50, 100] as const;

export default function BatchPreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { quantity, live, choose } = useBatchScene(canvas, 10, createTags);

  const label = quantity === 1 ? 'One sample' : quantity + ' pieces';
  return <figure className={styles.preview} aria-label="Preview a production run">
    <div className={styles.stage} role="img" aria-label={label + (quantity === 1 ? ' of a white first tooth tag with coloured trim' : ', white first tooth tags with coloured trim')}>
      {!live && <img width={1024} height={768} loading="lazy" src={'/studio/tags-' + quantity + '.webp'} alt=""
        onLoad={({ currentTarget }) => {
          if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            currentTarget.animate?.([{ opacity: .65 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
          }
        }}/>}
      <canvas ref={canvas} aria-hidden="true" hidden={!live}/>
      <span className={styles.tag}>3D preview</span>
      <span className={styles.amount} aria-hidden="true">× {quantity}</span>
    </div>
    <figcaption>
      <div className={styles.label}>Preview quantity</div>
      <div className={styles.controls} role="group" aria-label="Preview quantity">
        {quantities.map(n => <button type="button" key={n} aria-pressed={n === quantity}
          aria-label={n === 1 ? 'One sample' : n + ' pieces'} onClick={() => choose(n)}>
          {n === 1 ? 'Sample' : n}
        </button>)}
      </div>
    </figcaption>
  </figure>;
}
