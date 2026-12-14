'use client';

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { ProjectImage } from '../../content/types';
import styles from './photo-gallery.module.css';

type Gallery = {
  title: string;
  photos: ProjectImage[];
  open: (index: number, trigger: HTMLAnchorElement) => void;
};
const GalleryContext = createContext<Gallery | null>(null);

function Icon({ path }: { path: string }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={path}/>
  </svg>;
}

/** The original is a regular link, so the photographs still open without JavaScript. */
export function GalleryPhoto({ index, sizes, className }: { index: number; sizes: string; className?: string }) {
  const gallery = useContext(GalleryContext)!;
  const { src, width, height, smallWidth, alt } = gallery.photos[index];
  const count = gallery.photos.length;
  const description = alt || gallery.title;
  return <a href={src} className={styles.photo} aria-haspopup="dialog"
    style={width && height ? { '--photo-ratio': width / height } as React.CSSProperties : undefined}
    aria-label={`Enlarge photo ${index + 1} of ${count}, ${description}`}
    onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.HTMLDialogElement) return;
      event.preventDefault();
      gallery.open(index, event.currentTarget);
    }}>
    <img className={className} src={src} width={width} height={height} alt={description}
      srcSet={smallWidth && width ? `${src.replace('.webp', '-small.webp')} ${smallWidth}w, ${src} ${width}w` : undefined}
      sizes={sizes} loading={index ? 'lazy' : 'eager'}/>
    <span className={styles.expand} aria-hidden="true">
      <Icon path="M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5"/>
      {index === 0 && (count > 1 ? `View ${count} photos` : 'Enlarge photo')}
    </span>
  </a>;
}

export default function PhotoGallery({ title, photos, children }: Pick<Gallery, 'photos' | 'title'> & { children: ReactNode }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const isOpen = selected !== null;
  const photo = isOpen ? photos[selected] : null;

  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const initialOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = initialOverflow; };
  }, [isOpen]);

  useLayoutEffect(() => {
    const stage = viewport.current;
    if (!isOpen || !stage) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
  }, [selected, isOpen, zoom]);

  function move(step: number) {
    if (photos.length < 2) return;
    setZoom(false);
    setSelected(current => current === null ? null : (current + step + photos.length) % photos.length);
  }

  return <GalleryContext.Provider value={{ photos, title, open(index, trigger) {
    opener.current = trigger;
    setSelected(index);
  } }}>
    {children}
    {isOpen && photo && <dialog className={styles.viewer} ref={dialog} aria-label={title}
      onClose={() => {
        drag.current = null;
        setSelected(null);
        setZoom(false);
        opener.current?.focus({ preventScroll: true });
      }}
      onKeyDown={event => {
        if (event.altKey || event.metaKey || event.ctrlKey || (zoom && event.target === viewport.current)) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          move(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}>
      <div className={styles.heading}>
        <span>{title}</span>
        <button type="button" aria-label="Close gallery" onClick={() => dialog.current?.close()}><Icon path="M5 5l14 14M19 5 5 19"/></button>
      </div>
      <div ref={viewport} className={styles.viewport} data-zoom={zoom} tabIndex={zoom ? 0 : undefined}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || (zoom && event.pointerType === 'touch')) return;
          const stage = event.currentTarget;
          stage.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
        }}
        onPointerMove={event => {
          if (!event.isPrimary || !zoom || !drag.current) return;
          event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX;
          event.currentTarget.scrollTop = drag.current.top + drag.current.y - event.clientY;
        }}
        onPointerCancel={() => { drag.current = null; }}
        onPointerUp={event => {
          const start = drag.current;
          drag.current = null;
          if (!start || zoom || !event.isPrimary) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > Math.max(42, Math.abs(event.clientY - start.y) * 1.35)) move(dx < 0 ? 1 : -1);
        }}>
        <img key={photo.src} src={photo.src} alt={photo.alt || title} width={photo.width} height={photo.height}
          draggable={false} style={{ '--photo-ratio': (photo.width ?? 1) / (photo.height ?? 1) } as React.CSSProperties}/>
      </div>
      <div className={styles.controls}>
        {photos.length > 1 && <button type="button" aria-label="Previous photo" onClick={() => move(-1)}><Icon path="M20 12H4m7-7-7 7 7 7"/></button>}
        <span aria-live="polite" aria-atomic="true">{selected + 1} / {photos.length}</span>
        {photos.length > 1 && <button type="button" aria-label="Next photo" onClick={() => move(1)}><Icon path="M4 12h16m-7-7 7 7-7 7"/></button>}
        <button type="button" className={styles.zoom} onClick={() => setZoom(!zoom)}>
          <Icon path={'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6' + (zoom ? '' : 'M10 7v6')}/>
          {zoom ? 'Zoom out' : 'Zoom in'}
        </button>
      </div>
    </dialog>}
  </GalleryContext.Provider>;
}
