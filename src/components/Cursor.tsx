import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Bespoke cursor: a small gold dot and a trailing ring that grows over interactive
 * elements and displays contextual labels from [data-cursor]. Desktop / fine pointers only.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    const label = ring.querySelector<HTMLSpanElement>('.cursor-ring__label');

    document.documentElement.classList.add('has-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;
    let raf = 0;

    const setVisible = (next: boolean) => {
      if (visible === next) return;
      visible = next;
      dot.classList.toggle('is-visible', next);
      ring.classList.toggle('is-visible', next);
    };

    const inspectTarget = (target: EventTarget | null) => {
      const element = target instanceof Element ? target : null;
      if (!element) {
        ring.classList.remove('is-hover', 'is-label');
        if (label) label.textContent = '';
        return;
      }
      const input = element.closest('input, textarea, select');
      if (input) {
        ring.classList.add('is-hidden');
        dot.classList.add('is-hidden');
        return;
      }
      ring.classList.remove('is-hidden');
      dot.classList.remove('is-hidden');

      const labelled = element.closest<HTMLElement>('[data-cursor]');
      const text = labelled?.dataset.cursor?.trim();
      if (text) {
        ring.classList.add('is-label');
        ring.classList.remove('is-hover');
        if (label) label.textContent = text;
        return;
      }
      ring.classList.remove('is-label');
      if (label) label.textContent = '';
      const interactive = element.closest('a, button, [role="button"], summary, label');
      ring.classList.toggle('is-hover', Boolean(interactive));
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        dotX = ringX = mouseX;
        dotY = ringY = mouseY;
        setVisible(true);
      }
      inspectTarget(event.target);
    };

    const onPointerOver = (event: PointerEvent) => inspectTarget(event.target);
    const onPointerLeave = () => {
      setVisible(false);
      ring.classList.remove('is-hover', 'is-label');
    };
    const onWindowBlur = () => setVisible(false);

    const tick = () => {
      dotX += (mouseX - dotX) * 0.55;
      dotY += (mouseY - dotY) * 0.55;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onWindowBlur);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onWindowBlur);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return createPortal(
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span className="cursor-ring__label" />
      </div>
    </>,
    document.body,
  );
}
