'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { preloadPrinterAssets } from '../../lib/printer-assets';
import styles from './occasion-hero.module.css';

const panels = [
  {
    label: 'Made in Sydney', detail: 'Custom & wholesale', title: 'Bulk 3D printing,', emphasis: 'made personal.',
    text: 'Custom products, branded merchandise and event favours for businesses and families across Australia.',
    action: 'See it print', next: .54,
  },
  {
    label: 'In the studio', detail: 'Printing', title: 'Layer by', emphasis: 'layer.',
    text: 'Try matte ivory or satin gold on the sculpture. We also print in colour for logos and custom designs.',
    action: 'Finish print', next: .915,
  },
  {
    label: 'Made in Sydney', detail: 'The finished piece', title: 'Ready to', emphasis: 'give.',
    text: 'Repeat one design for a wholesale run or add a different name to each gift. Ask us about boxes and ribbon.',
    action: 'View range', next: 1,
  },
];

const clamp = (p: number) => Math.max(0, Math.min(1, p));
const framePath = (gold: boolean, index: number) => '/models/occasion/' + (gold ? 'gold' : 'ivory') + '/' + index + '.webp';
type Scene = NonNullable<Awaited<ReturnType<typeof import('./occasion-scene').createPrintScene>>>;

function Arrow({ down = false }: { down?: boolean }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d={down ? 'M12 2v19M4 13l8 8 8-8' : 'M4 20 19 5M5 5h14v14'} fill="none" stroke="currentColor" strokeWidth={down ? 1.6 : 1.8} />
  </svg>;
}

function hardwareRendererAvailable() {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const software = debug && /swiftshader|llvmpipe|software|WARP/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !software;
}

export default function OccasionHero() {
  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef<HTMLElement>(null);
  const phase = useRef<HTMLSpanElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const finish = useRef(true);
  const controller = useRef<{ refresh: () => void; jump: (next: number) => void } | null>(null);
  const [gold, setGold] = useState(true);
  const [chapter, setChapter] = useState(0);
  const [animated, setAnimated] = useState(true);

  useEffect(() => {
    const section = root.current!;
    const pin = sticky.current!;
    const image = picture.current!;
    const surface = canvas.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Phones, upright or on their side, keep the prepared frames. Starting the live scene there
    // blocks the page for about a second, just as visitors reach for the quote button.
    const mobile = window.matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const lifetime = new AbortController();
    const signal = lifetime.signal;
    let scene: Scene | undefined;
    let start = 0, span = 1, position = 0, target = 0;
    let currentPanel = -1, previousPercent = -1, currentFrame = 0, displayedFrame = 0;
    let raf = 0, previousTime = 0, lastRender = 0, slowFrames = 0;
    let wanted = '', showing = image.getAttribute('src')!;
    const cache = new Map<string, HTMLImageElement>();

    // Decode ahead in the current direction only. The other finish costs nothing until selected.
    function prepare(url: string) {
      const cached = cache.get(url);
      if (cached) return cached;
      const img = new Image();
      img.src = url;
      cache.set(url, img);
      if (cache.size > 14) cache.delete(cache.keys().next().value!);
      return img;
    }
    function stills(p: number) {
      // On phones the fallback needs fewer distinct images for the shorter scroll.
      const stride = mobile.matches ? 2 : 1;
      const index = Math.round(p * 120 / stride) * stride;
      const selected = finish.current;
      const url = framePath(selected, index);
      if (url === wanted) return;
      const direction = index >= currentFrame ? 1 : -1;
      currentFrame = index;
      wanted = url;
      const commit = () => {
        if (signal.aborted || scene || selected !== finish.current) return;
        // On slower connections the scroll can outpace decoding. Show the closest
        // available frame without letting a late response move us backwards.
        if (url !== wanted && (motion.matches || saveData || Math.abs(index - currentFrame) >= Math.abs(displayedFrame - currentFrame))) return;
        if (showing !== url) image.src = url;
        showing = url;
        displayedFrame = index;
        image.hidden = false;
        surface.hidden = true;
        section.dataset.renderer = 'frames';
      };
      if (showing === url) {
        commit();
        return;
      }
      const frame = prepare(url);
      if (frame.complete && frame.naturalWidth) commit();
      else frame.decode().then(commit, () => {
        cache.delete(url);
        if (wanted === url) wanted = '';
      });
      if (motion.matches || saveData) return;
      const ahead = mobile.matches ? 1 : 3;
      for (let j = 1; j <= ahead; j++) {
        const next = index + j * direction * stride;
        if (next >= 0 && next <= 120) prepare(framePath(finish.current, next)).decode().catch(() => {});
      }
    }

    function fallback() {
      scene?.dispose();
      scene = undefined;
      wanted = '';
      stills(motion.matches || saveData ? 1 : clamp(position / .915));
    }

    function paint(p: number) {
      position = p;
      const still = motion.matches || saveData;
      const v = still ? 1 : clamp(p / .915);
      const nextPanel = still || p < .295 ? 0 : p < .765 ? 1 : 2;
      if (currentPanel !== nextPanel) {
        currentPanel = nextPanel;
        setChapter(nextPanel);
      }
      const fraction = clamp(.268 + .732 * v / .84);
      const number = Math.floor(fraction * 100);
      if (previousPercent !== number) {
        previousPercent = number;
        percent.current!.textContent = number + '%';
        phase.current!.textContent = number === 100 ? 'Complete' : 'Printing';
      }
      progress.current!.style.transform = 'scaleX(' + fraction + ')';
      if (!scene) {
        stills(v);
        return;
      }
      const now = performance.now();
      const dt = now - lastRender;
      lastRender = now;
      slowFrames = dt > 75 && dt < 350 ? slowFrames + 1 : 0;
      if (slowFrames >= 4) {
        fallback();
        return;
      }
      try {
        scene.draw(v, finish.current);
      } catch {
        fallback();
      }
    }

    function advance(now: number) {
      raf = 0;
      if (document.hidden) return;
      const dt = now - previousTime;
      previousTime = now;
      const diff = target - position;
      const snap = dt > 95 || Math.abs(diff) > .31 || Math.abs(diff) < .00025;
      if (diff) paint(snap ? target : target - diff * Math.exp(-dt / 46));
      if (target !== position) raf = requestAnimationFrame(advance);
    }

    function queue() {
      target = motion.matches || saveData ? 0 : clamp((scrollY - start) / span);
      if (!raf && target !== position) {
        previousTime = performance.now() - 15;
        raf = requestAnimationFrame(advance);
      }
    }

    function layout() {
      if (signal.aborted || document.hidden) return;
      const top = Number.parseFloat(getComputedStyle(pin).top) || 0;
      start = section.getBoundingClientRect().top + scrollY - top;
      span = Math.max(1, section.offsetHeight - pin.offsetHeight);
      target = motion.matches || saveData ? 0 : clamp((scrollY - start) / span);
      paint(target);
    }

    let loading = false, supported: boolean | undefined;
    async function upgrade() {
      if (signal.aborted || motion.matches || mobile.matches || saveData || loading || scene) return;
      loading = true;
      try {
        supported ??= hardwareRendererAvailable();
        if (!supported) return;
        preloadPrinterAssets();
        const { createPrintScene } = await import('./occasion-scene');
        if (signal.aborted || motion.matches) return;
        const ready = await createPrintScene(surface, signal);
        if (!ready) return;
        if (signal.aborted || motion.matches) {
          ready.dispose();
          return;
        }
        scene = ready;
        surface.hidden = false;
        paint(position);
        if (scene) {
          image.hidden = true;
          cache.clear();
          section.dataset.renderer = 'webgl';
        }
      } catch {
        if (!signal.aborted) fallback();
      } finally {
        loading = false;
      }
    }

    let deferred = 0, inView = false;
    function scheduleUpgrade() {
      if (!inView || document.hidden || scene || loading || supported === false || motion.matches || mobile.matches || saveData) return;
      cancelAnimationFrame(deferred);
      deferred = requestAnimationFrame(() => { deferred = requestAnimationFrame(upgrade); });
    }
    function preference() {
      const enabled = !motion.matches && !saveData;
      setAnimated(enabled);
      if (!enabled) fallback();
      layout();
      if (enabled) scheduleUpgrade();
    }
    controller.current = {
      refresh: () => paint(position),
      jump: next => window.scrollTo({ top: start + span * next, behavior: 'smooth' }),
    };
    preference();
    // Visitors following a section link can skip the 3D bundle until they reach the printer.
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) scheduleUpgrade();
      else cancelAnimationFrame(deferred);
    });
    visibility.observe(pin);
    const resize = new ResizeObserver(layout);
    resize.observe(section);
    resize.observe(pin);
    resize.observe(surface.parentElement!);
    document.fonts.ready.then(layout);
    window.addEventListener('scroll', queue, { passive: true, signal });
    document.addEventListener('visibilitychange', () => { layout(); scheduleUpgrade(); }, { signal });
    motion.addEventListener('change', preference, { signal });
    // A desktop window widened past the phone layout can still move up to the live scene.
    mobile.addEventListener('change', scheduleUpgrade, { signal });
    surface.addEventListener('webglcontextlost', fallback, { signal });
    return () => {
      lifetime.abort();
      controller.current = null;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(deferred);
      visibility.disconnect();
      resize.disconnect();
      scene?.dispose();
      cache.clear();
    };
  }, []);

  function selectFinish(useGold: boolean) {
    finish.current = useGold;
    setGold(useGold);
    controller.current?.refresh();
  }

  function proceed(event: MouseEvent<HTMLAnchorElement>) {
    if (!animated || chapter === 2 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    controller.current?.jump(panels[chapter].next);
  }

  return <section id="feature" ref={root} className={styles.feature} data-animated={animated} data-chapter={chapter} aria-label="Watch the sculpture take shape">
    <div className={styles.pin} ref={sticky}>
      <div className={styles.intro}>
        <div className={styles.panels}>
          {panels.map((panel, i) => {
            const Heading = i === 0 ? 'h1' : 'h2';
            return <article key={panel.title} aria-hidden={i !== chapter}>
              <div className={styles.kicker}><i />{panel.label}<span>/ &nbsp; {panel.detail}</span><i /></div>
              <Heading>{panel.title} <br /><em>{panel.emphasis}</em></Heading>
              <p>{panel.text}</p>
            </article>;
          })}
        </div>
        <div className={styles.actions}>
          <a className={styles.cta} href="/enquiry?route=supply">Get a bulk quote <Arrow /></a>
          <a className={styles.step} href="#occasions" onClick={proceed}>{animated ? panels[chapter].action : 'View range'} <Arrow down /></a>
        </div>
        <div className={styles.fine}>{chapter === 2 ? <a href={'/products/saint-michael-statue' + (gold ? '' : '?finish=ivory') + '#statues'}>Explore Saint Michael in 360° ↗</a> : <>From 10 pieces <b>·</b> <a href="/pages/wholesale">Bulk &amp; wholesale orders ↗</a><span>Free design mockup</span></>}</div>
        <a className={styles.explore} href="#occasions"><Arrow down />Explore by occasion</a>
      </div>
      <figure className={styles.stage}>
        <div className={styles.model} role="img" aria-label="A 3D printer building the studio’s winged sculpture, layer by layer">
          <img ref={picture} width="620" height="620" fetchPriority="high" alt="" src={framePath(true, 0)} />
          <canvas ref={canvas} aria-hidden="true" hidden />
        </div>
        <div className={styles.finishes} role="group" aria-label="Sculpture finish">
          <button type="button" title="Matte ivory" aria-pressed={!gold} onClick={() => selectFinish(false)}>Matte ivory</button>
          <button type="button" title="Satin gold" aria-pressed={gold} onClick={() => selectFinish(true)}>Satin gold</button>
        </div>
        <figcaption>
          <span ref={phase}>Printing</span><span className={styles.track}><i ref={progress} /></span><span ref={percent}>26%</span>
        </figcaption>
      </figure>
    </div>
  </section>;
}
