import { useEffect, useRef, useState, type RefObject } from 'react';

type Scene = { select: (count: number, animate: boolean) => void };

/** Start a live batch when its canvas is near the screen. Until then, and on devices without a capable
 *  graphics chip, `live` stays false and the caller shows a prepared image of the same quantity. */
export function useBatchScene(canvas: RefObject<HTMLCanvasElement | null>, initial: number,
  create: (canvas: HTMLCanvasElement, count: number, signal: AbortSignal) => Promise<Scene | undefined>) {
  const scene = useRef<Scene>(undefined);
  const current = useRef(initial);
  const start = useRef(create);
  const [quantity, setQuantity] = useState(initial);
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
        const first = current.current;
        const ready = await start.current(target, first, signal);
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
  }, [canvas]);

  function choose(next: number) {
    if (current.current === next) return;
    current.current = next;
    setQuantity(next);
    scene.current?.select(next, !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  return { quantity, live, choose };
}
