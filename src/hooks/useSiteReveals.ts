import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-driven choreography: [data-reveal] fades/slides in on entry,
 * [data-parallax] drifts gently inside its clipping parent.
 * Re-runs once the preloader has lifted, and skips motion when reduced motion is requested.
 */
export function useSiteReveals(entered: boolean, reduced: boolean) {
  useEffect(() => {
    if (!entered) return;

    let ctx: gsap.Context | undefined;
    let raf = 0;

    const run = () => {
      const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      if (reduced) {
        gsap.set(reveals, { autoAlpha: 1, y: 0, clearProps: 'transform,opacity,visibility' });
        return;
      }

      ctx = gsap.context(() => {
        reveals.forEach((el) => {
          const delay = Number.parseFloat(el.dataset.delay ?? '0') || 0;
          const distance = Number.parseFloat(el.dataset.revealY ?? '36') || 36;
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: distance },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1.15,
              ease: 'power3.out',
              delay,
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          const strength = Number.parseFloat(el.dataset.parallax ?? '0.08') || 0.08;
          gsap.fromTo(
            el,
            { yPercent: -strength * 100 },
            {
              yPercent: strength * 100,
              ease: 'none',
              scrollTrigger: {
                trigger: el.parentElement ?? el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });
      });

      ScrollTrigger.refresh();
    };

    raf = requestAnimationFrame(() => {
      run();
      window.setTimeout(() => ScrollTrigger.refresh(), 450);
    });

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      cancelAnimationFrame(raf);
      ctx?.revert();
    };
  }, [entered, reduced]);
}
