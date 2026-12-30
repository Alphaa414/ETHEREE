import { useRef } from 'react';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { useReducedMotion, useVisible } from '../hooks/useEnvironment';
import { scrollToSection } from '../lib/smooth';
import { useStore } from '../store/useStore';
import HeroScene from '../three/HeroScene';
import { createDragState, dragHandlers, type DragState } from '../three/shared';
import SceneBoundary from './SceneBoundary';

export default function Hero() {
  const entered = useStore((state) => state.entered);
  const reduced = useReducedMotion();
  const dragRef = useRef<DragState>(createDragState());
  const { ref: sectionRef, visible } = useVisible<HTMLElement>('120px 0px', 0.01);

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`hero ${entered ? 'is-ready' : ''}`}
      aria-label="ÉTHÉRÉE — Collection N° 07, Nocturne"
    >
      <div
        className="hero__canvas-wrap"
        data-cursor="Glisser"
        {...dragHandlers(dragRef.current, 0.0045)}
      >
        <SceneBoundary fallback={<div className="hero__canvas-fallback" aria-hidden="true" />}>
          <HeroScene dragRef={dragRef} paused={!visible} reduced={reduced} />
        </SceneBoundary>
      </div>
      <div className="hero__veil" aria-hidden="true" />

      <div className="hero__content container">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-line" aria-hidden="true" />
            Collection N° 07 — Automne / Hiver 2026
          </p>
          <h1 className="hero__title">
            <span className="hero__title-mask">
              <span className="hero__title-text">
                Noctur<em>ne</em>
              </span>
            </span>
          </h1>
          <p className="hero__lede">
            Une couture de l'ombre et de la lumière. Des pièces d'exception, façonnées à la main
            dans notre atelier parisien.
          </p>
          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--ivory"
              onClick={() => scrollToSection('collection', -40)}
            >
              Découvrir la collection
              <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => scrollToSection('atelier', -40)}
              data-cursor="Créer"
            >
              <Sparkles size={15} strokeWidth={1.5} aria-hidden="true" />
              Créer sa pièce sur mesure
            </button>
          </div>
        </div>
      </div>

      <div className="hero__meta container">
        <span className="hero__meta-item hero__meta-item--coords">48.8566° N — 2.3522° E</span>
        <button
          type="button"
          className="hero__scroll"
          onClick={() => scrollToSection('collection', -40)}
          aria-label="Défiler vers la collection"
        >
          <span className="hero__scroll-text">Défiler</span>
          <span className="hero__scroll-line" aria-hidden="true" />
          <ArrowDown size={13} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <span className="hero__meta-item hero__meta-item--right">Maison fondée en 1987 — Paris</span>
      </div>

      <div className="hero__side" aria-hidden="true">
        <span>ÉTHÉRÉE — PARIS</span>
        <i />
        <span>Collection Nocturne</span>
      </div>
    </section>
  );
}
