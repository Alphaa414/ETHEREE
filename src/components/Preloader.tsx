import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store/useStore';

/**
 * Couture curtain preloader: counts to 100, lifts the curtain, then lets the hero enter.
 * Skipped on repeat visits within the same browser session.
 */
export default function Preloader() {
  const setEntered = useStore((state) => state.setEntered);
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let visited = false;
    try {
      visited = sessionStorage.getItem('etheree-visited') === '1';
    } catch {
      visited = false;
    }

    if (visited) {
      setEntered(true);
      setGone(true);
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 520 : 1950;
    const timers: number[] = [];
    let raf = 0;
    const start = performance.now();

    const finish = () => {
      setProgress(100);
      try {
        sessionStorage.setItem('etheree-visited', '1');
      } catch {
        /* storage unavailable — ignore */
      }
      setEntered(true);
      timers.push(
        window.setTimeout(() => setLeaving(true), reduced ? 60 : 260),
        window.setTimeout(() => setGone(true), reduced ? 520 : 1280),
      );
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setProgress(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [setEntered]);

  if (gone) return null;

  const display = String(progress).padStart(2, '0');

  return createPortal(
    <div
      className={`preloader ${leaving ? 'is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Ouverture de la Maison ÉTHÉRÉE"
    >
      <div className="preloader__inner">
        <div className="preloader__ornament" aria-hidden="true">
          <span />
          <svg viewBox="0 0 24 24" width="14" height="14">
            <path d="M12 1.5 22.5 12 12 22.5 1.5 12Z" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M12 6.5 17.5 12 12 17.5 6.5 12Z" fill="currentColor" />
          </svg>
          <span />
        </div>
        <h1 className="preloader__brand">ÉTHÉRÉE</h1>
        <p className="preloader__sub">Maison de Couture — Paris</p>
        <div className="preloader__bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>
      <div className="preloader__footer">
        <span>Collection N° 07 — Nocturne</span>
        <span className="preloader__count">
          {display}
          <i>/ 100</i>
        </span>
      </div>
    </div>,
    document.body,
  );
}
