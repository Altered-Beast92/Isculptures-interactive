'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './batch-preview.module.css';

const quantities = [1, 10, 50, 100] as const;
type Count = typeof quantities[number];
type Scene = Awaited<ReturnType<typeof import('./batch-scene').createBatchScene>>;

export default function BatchPreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene>(undefined);
  const current = useRef<Count>(10);
  const [quantity, setQuantity] = useState<Count>(10);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const target = canvas.current!;
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const fallback = () => {
      setLive(false);
      scene.current = undefined;
      lifetime.abort();
    };

    // Keep the same four views available on low-power devices, even without WebGL.
    async function prepare() {
      if (motion.matches || connection?.saveData || signal.aborted) return;
      try {
        const gl = target.getContext('webgl2', { antialias: true, failIfMajorPerformanceCaveat: true });
        if (!gl) return;
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        if (debug && /swiftshader|llvmpipe|software|WARP/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))) return;
        target.width = Math.min(1120, Math.ceil(target.parentElement!.clientWidth * devicePixelRatio));
        target.height = Math.round(target.width * .75);
        const { createBatchScene } = await import('./batch-scene');
        if (signal.aborted) return;
        const first = current.current;
        const ready = await createBatchScene(target, first, signal);
        if (signal.aborted || !ready) return;
        if (current.current !== first) ready.select(current.current, false);
        scene.current = ready;
        setLive(true);
      } catch { if (!signal.aborted) fallback(); }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        void prepare();
      }
    }, {rootMargin: '160px'});
    observer.observe(target.parentElement!);
    target.addEventListener('webglcontextlost', fallback, { signal });
    motion.addEventListener('change', () => scene.current?.select(current.current, false), {signal});
    return () => {
      observer.disconnect();
      scene.current = undefined;
      lifetime.abort();
    };
  }, []);

  function choose(next: Count) {
    if (current.current === next) return;
    current.current = next;
    setQuantity(next);
    scene.current?.select(next, !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  const label = quantity === 1 ? 'One sample' : quantity + ' pieces';
  return <figure className={styles.preview} aria-label="Preview a production run">
    <div className={styles.stage} role="img" aria-label={label + ' of a sculptural knot design on black bases'}>
      {!live && <img width={1024} height={768} loading="lazy" src={'/studio/batch-' + quantity + '.webp'} alt=""
        onLoad={({ currentTarget }) => {
          if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            currentTarget.animate?.([{ opacity: .65 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
          }
        }}/>}
      <canvas ref={canvas} aria-hidden="true" hidden={!live}/>
      <span className={styles.tag}>Studio render</span>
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
