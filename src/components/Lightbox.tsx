import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LOOKBOOK } from '../data/content';
import { useDialog } from '../hooks/useDialog';
import { useStore } from '../store/useStore';

export default function Lightbox() {
  const index = useStore((state) => state.lightboxIndex);
  const closeLightbox = useStore((state) => state.closeLightbox);
  const openLightbox = useStore((state) => state.openLightbox);
  const active = index !== null;
  const entry = active ? LOOKBOOK[index] ?? null : null;
  const ref = useDialog<HTMLDivElement>(active, closeLightbox);

  const step = (direction: number) => {
    if (index === null) return;
    const next = (index + direction + LOOKBOOK.length) % LOOKBOOK.length;
    openLightbox(next);
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const next = ((index ?? 0) + 1) % LOOKBOOK.length;
        openLightbox(next);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const next = ((index ?? 0) - 1 + LOOKBOOK.length) % LOOKBOOK.length;
        openLightbox(next);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, index, openLightbox]);

  return createPortal(
    <AnimatePresence>
      {entry && index !== null && (
        <motion.div
          ref={ref}
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${entry.title} — image agrandie`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="lightbox__backdrop" onClick={closeLightbox} aria-hidden="true" />

          <div className="lightbox__top">
            <span className="lightbox__brand">ÉTHÉRÉE — Lookbook N° 07</span>
            <span className="lightbox__chapter">
              Chapitre {String(index + 1).padStart(2, '0')} / {String(LOOKBOOK.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="icon-btn icon-btn--light"
              onClick={closeLightbox}
              aria-label="Fermer l'image agrandie"
              data-autofocus
            >
              <X size={20} strokeWidth={1.4} />
            </button>
          </div>

          <div className="lightbox__stage">
            <button
              type="button"
              className="lightbox__nav lightbox__nav--prev"
              onClick={() => step(-1)}
              aria-label="Tableau précédent"
            >
              <ChevronLeft size={22} strokeWidth={1.3} aria-hidden="true" />
            </button>

            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={entry.id}
                className="lightbox__figure"
                initial={{ opacity: 0, y: 22, scale: 0.975 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.985 }}
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              >
                <img src={entry.image} alt={entry.alt} draggable={false} />
                <figcaption>
                  <div>
                    <h3>{entry.title}</h3>
                    <span>{entry.place}</span>
                  </div>
                  <p>{entry.caption}</p>
                </figcaption>
              </motion.figure>
            </AnimatePresence>

            <button
              type="button"
              className="lightbox__nav lightbox__nav--next"
              onClick={() => step(1)}
              aria-label="Tableau suivant"
            >
              <ChevronRight size={22} strokeWidth={1.3} aria-hidden="true" />
            </button>
          </div>

          <div className="lightbox__progress" aria-hidden="true">
            {LOOKBOOK.map((item, itemIndex) => (
              <span key={item.id} className={itemIndex === index ? 'is-active' : ''} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
