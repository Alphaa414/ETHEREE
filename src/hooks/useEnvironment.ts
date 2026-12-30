import { useEffect, useRef, useState } from 'react';
import { initSmoothScroll } from '../lib/smooth';

/** Tracks the user's reduced-motion preference. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/** Initialises Lenis + GSAP scroll integration; respects reduced motion. */
export function useSmoothScroll(prefersReduced: boolean) {
  useEffect(() => {
    const cleanup = initSmoothScroll(prefersReduced);
    return cleanup;
  }, [prefersReduced]);
}

/** Returns true once the element has entered (or is close to) the viewport. */
export function useInView<T extends HTMLElement>(rootMargin = '320px 0px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}

/** Tracks whether an element is currently visible in the viewport (pauses 3D rendering offscreen). */
export function useVisible<T extends HTMLElement>(rootMargin = '80px 0px', threshold = 0.01) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setVisible(entry.isIntersecting);
      },
      { rootMargin, threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return { ref, visible };
}

/**
 * Combined lazy-mount + visibility observer for 3D scenes.
 * `mount` flips to true once the element approaches the viewport (stays true);
 * `visible` tracks live intersection so the render loop can be paused off-screen.
 */
export function useSceneMount<T extends HTMLElement>(nearMargin = '520px 0px', visibleMargin = '80px 0px') {
  const [node, setNode] = useState<T | null>(null);
  const [mount, setMount] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setMount(true);
      setVisible(true);
      return;
    }
    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMount(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin: nearMargin, threshold: 0 },
    );
    nearObserver.observe(node);
    return () => nearObserver.disconnect();
  }, [node, nearMargin]);

  useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setVisible(entry.isIntersecting);
      },
      { rootMargin: visibleMargin, threshold: 0.01 },
    );
    visibilityObserver.observe(node);
    return () => visibilityObserver.disconnect();
  }, [node, visibleMargin]);

  return { ref: setNode, mount, visible };
}

/** Locks page scroll (incl. Lenis) while `locked` is true under the given key. */
export function useScrollLock(key: string, locked: boolean, lockFn: (key: string, locked: boolean) => void) {
  useEffect(() => {
    if (!locked) return;
    lockFn(key, true);
    return () => lockFn(key, false);
  }, [key, locked, lockFn]);
}

/** Simple event listener helper. */
export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active, onEscape]);
}
