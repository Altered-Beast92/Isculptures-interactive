'use client';

import { useEffect, useState } from 'react';
import Turntable from './turntable';
import styles from './sculpture-viewer.module.css';

const finishes = { gold: 'Satin gold', ivory: 'Matte ivory' } as const;

export default function SculptureViewer() {
  const [finish, setFinish] = useState<keyof typeof finishes>('gold');
  const [split, setSplit] = useState(50);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('finish') === 'ivory') setFinish('ivory');
  }, []);

  const path = '/models/turntable/' + finish;
  const design = <div className={styles.comparison}>
    <img src={path + '-0.webp'} alt={'Saint Michael in ' + finishes[finish]} width={960} height={960} draggable={false}/>
    <div className={styles.mesh} style={{ clipPath: 'inset(0 ' + (100-split) + '% 0 0)' }}>
      <img src="/models/turntable/wire.webp" alt="Wireframe of the same 3D model" width={960} height={960} draggable={false}/>
    </div>
    <div className={styles.divider} aria-hidden="true" style={{ left: split + '%' }}>
      <svg viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="m13 11-5 5 5 5m6-10 5 5-5 5"/>
      </svg>
    </div>
    <input type="range" aria-label="Compare design and finish" min="0" max="100" value={split}
      aria-valuetext={split + '% mesh, ' + (100 - split) + '% ' + finishes[finish]}
      onChange={event => setSplit(event.currentTarget.valueAsNumber)}/>
  </div>;

  return <Turntable label="Saint Michael" finish={finishes[finish]} angles={48} path={path} design={design}>
    <div className={styles.finishes} role="group" aria-label="Preview finish">
      {(['gold', 'ivory'] as const).map(option =>
        <button key={option} type="button" aria-pressed={finish === option}
          onClick={() => setFinish(option)}>
          <i className={styles[option]} aria-hidden="true"/>{finishes[option]}
        </button>)}
    </div>
  </Turntable>;
}
