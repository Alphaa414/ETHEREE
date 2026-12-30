import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
const locks = new Set<string>();

function syncLock() {
  const locked = locks.size > 0;
  document.documentElement.classList.toggle('scroll-locked', locked);
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
}

/** Initialise Lenis and wire it into GSAP's ticker + ScrollTrigger. Returns a cleanup. */
export function initSmoothScroll(prefersReduced: boolean): () => void {
  if (prefersReduced) {
    document.documentElement.classList.add('reduced-motion');
    syncLock();
    return () => {};
  }
  document.documentElement.classList.remove('reduced-motion');
  if (lenis) return () => {};

  const instance = new Lenis({
    lerp: 0.095,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.5,
    smoothWheel: true,
  });
  lenis = instance;

  const onScroll = () => ScrollTrigger.update();
  instance.on('scroll', onScroll);

  tickerFn = (time: number) => {
    instance.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  syncLock();

  return () => {
    instance.off('scroll', onScroll);
    if (tickerFn) gsap.ticker.remove(tickerFn);
    tickerFn = null;
    instance.destroy();
    lenis = null;
  };
}

export function setScrollLock(key: string, locked: boolean) {
  if (locked) locks.add(key);
  else locks.delete(key);
  syncLock();
}

export function scrollToSection(id: string, offset = -64) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(target, {
      offset,
      duration: 1.5,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: 'auto' });
  }
}

export function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  } else {
    window.scrollTo({ top: 0 });
  }
}
