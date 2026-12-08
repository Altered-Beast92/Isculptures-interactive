'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** A section that is open on larger screens and folded on phones, so a long list of links does not
 *  add a screen or two to the page. It is open in the exported HTML, so a laptop shows it without
 *  waiting for JavaScript; on a phone it folds once the page has loaded. It sits well below the
 *  first screen, so the fold never moves anything the visitor is looking at. */
export default function PhoneFold({ className, summary, children }: { className?: string; summary: ReactNode; children: ReactNode }) {
  const fold = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (fold.current && window.matchMedia('(max-width: 760px)').matches) fold.current.open = false;
  }, []);
  return <details ref={fold} className={className} open>{summary}{children}</details>;
}
