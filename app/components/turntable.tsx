'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import styles from './sculpture-viewer.module.css';

type Props = {
  label: string;
  finish: string;
  path: string;
  angles: number;
  design?: ReactNode;
  children?: ReactNode;
  tone?: string;
};

const wrap = (angle: number, total: number) => (angle % total + total) % total;

export default function Turntable({ label, finish, path, angles, design, children, tone }: Props) {
  const [compare, setCompare] = useState(false);
  const [angle, setAngle] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failedPath, setFailedPath] = useState('');
  const failed = failedPath === path;
  const [engaged, setEngaged] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; start: number; width: number } | null>(null);

  // Keep the initial request to one lazy poster. After interaction warm the
  // nearest angles, without retaining a full turn of decoded bitmaps in memory.
  useEffect(() => {
    if (!engaged || failed || compare) return;
    const pending = [1, -1, 2, -2].map(offset => {
      const img = new Image();
      img.fetchPriority = 'low';
      img.src = path + '-' + wrap(angle + offset, angles) + '.webp';
      return img;
    });
    return () => { for (const image of pending) if (!image.complete) image.removeAttribute('src'); };
  }, [angle, path, angles, engaged, failed, compare]);

  // User initiated playback only. Stop as soon as the viewer leaves the screen.
  useEffect(() => {
    if (!playing || !root.current) return;
    const stop = () => setPlaying(false);
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    observer.observe(root.current);
    document.addEventListener('visibilitychange', stop);
    const timer = window.setInterval(() => {
      if (root.current?.querySelector('img')?.complete) setAngle(n => wrap(n + 1, angles));
    }, 4000 / angles);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', stop);
      observer.disconnect();
    };
  }, [playing, angles]);

  const turn = (target: number) => {
    setPlaying(false);
    setFailedPath('');
    setEngaged(true);
    setAngle(wrap(target, angles));
  };
  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageDown: -6, PageUp: 6, Home: -angle, End: angles - angle - 1 };
    if (!Object.hasOwn(step, event.key)) return;
    event.preventDefault();
    turn(angle + step[event.key as keyof typeof step]);
  };
  const begin = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, start: angle, width: element.clientWidth };
    turn(angle);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const delta = Math.round((event.clientX - active.x) * angles / active.width);
    turn(active.start + delta);
  };

  return <div ref={root} className={styles.viewer} role="group" data-tone={tone} aria-label={label + ' sculpture preview'}>
    <div className={styles.top}>
      {design ? <div className={styles.modes} role="group" aria-label="Viewing mode">
        <button type="button" aria-pressed={!compare} onClick={() => setCompare(false)}>360°</button>
        <button type="button" aria-pressed={compare} onClick={() => {
          setPlaying(false); setFailedPath(''); setCompare(true);
        }}>Design view</button>
      </div> : <span>{finish}</span>}
      {compare ? <span>Mesh / finish</span> : <button type="button" aria-label={playing ? 'Pause rotation' : 'Play rotation'} onClick={() => {
        setEngaged(true); setFailedPath(''); setPlaying(!playing);
      }}>
        <svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M4 1.5 14 8 4 14.5Z'}/>
        </svg>
        {playing ? 'Pause' : 'Spin'}
      </button>}
    </div>
    <div className={styles.stage}>
      {compare ? design : <>
        <div className={styles.control} role="slider" tabIndex={0}
          aria-label={'Rotate ' + label} aria-valuemin={0} aria-valuemax={angles - 1} aria-valuenow={angle}
          aria-valuetext={angle * 360 / angles + ' degrees, ' + finish}
          onKeyDown={onKey} onPointerDown={begin} onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }}>
          <img src={path + '-' + angle + '.webp'} width={960} height={960}
            alt={label + ', ' + finish + ' preview'} draggable={false}
            loading={engaged ? 'eager' : 'lazy'}
            onError={() => { setPlaying(false); setFailedPath(path); setAngle(0); }}/>
        </div>
        <button className={styles.back} type="button" aria-label="Rotate left" onClick={() => turn(angle - angles / 12)}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>
        </button>
        <button className={styles.forward} type="button" aria-label="Rotate right" onClick={() => turn(angle + angles / 12)}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
        </button>
      </>}
    </div>
    <div className={styles.hint}>
      {failed ? 'View unavailable. Try another angle.' : tone && children ? <>Studio render {children}</> :
        <>Studio render · {compare ? 'Slide to compare' : playing ? 'Rotating' : 'Drag to rotate'}</>}
    </div>
    {!tone && children}
  </div>;
}
