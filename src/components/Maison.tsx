import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { STATS } from '../data/content';
import { useReducedMotion } from '../hooks/useEnvironment';
import { scrollToSection } from '../lib/smooth';

function CountUp({
  value,
  suffix,
  reduced,
  start,
}: {
  value: number;
  suffix?: string;
  reduced: boolean;
  start: boolean;
}) {
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    if (!start) return;
    let raf = 0;
    const duration = 1600;
    const begin = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - begin) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, reduced, value]);

  return (
    <>
      {display}
      {suffix && <i>{suffix}</i>}
    </>
  );
}

export default function Maison() {
  const reduced = useReducedMotion();
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsStarted, setStatsStarted] = useState(false);

  useEffect(() => {
    const node = statsRef.current;
    if (!node || statsStarted) return;
    if (typeof IntersectionObserver === 'undefined') {
      setStatsStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [statsStarted]);

  return (
    <section id="maison" className="maison section" aria-labelledby="maison-title">
      <div className="container">
        <div className="maison__layout">
          <div className="maison__visual" data-reveal data-reveal-y="40">
            <div className="maison__frame maison__frame--main">
              <div className="parallax-frame">
                <img
                  src="/images/atelier-hands.webp"
                  alt="Mains d'artisan épinglant un tissu de laine noire dans l'atelier ÉTHÉRÉE"
                  loading="lazy"
                  decoding="async"
                  data-parallax="0.055"
                />
              </div>
              <span className="maison__frame-caption">Le geste — Atelier du Marais</span>
            </div>

            <div className="maison__frame maison__frame--inset">
              <img
                src="/images/atelier-mannequin.webp"
                alt="Première d'atelier ajustant une toile sur un mannequin de couture"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="maison__seal" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path
                    id="maison-seal-path"
                    d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
                  />
                </defs>
                <circle cx="60" cy="60" r="58" className="maison__seal-bg" />
                <circle cx="60" cy="60" r="36" className="maison__seal-inner" />
                <text className="maison__seal-text">
                  <textPath href="#maison-seal-path" startOffset="0">
                    MAISON FONDÉE EN 1987 · PARIS · ÉTHÉRÉE ·
                  </textPath>
                </text>
              </svg>
              <span className="maison__seal-center">
                <i>É</i>
                <small>1987</small>
              </span>
            </div>
          </div>

          <div className="maison__content">
            <div data-reveal>
              <p className="eyebrow">
                <span className="eyebrow__num">04</span>
                La Maison
              </p>
              <h2 id="maison-title" className="display">
                L'art de la coupe, <em>depuis 1987.</em>
              </h2>
            </div>

            <div className="maison__text" data-reveal data-delay="0.1">
              <p className="maison__lead">
                Fondée en 1987 au cœur du Marais, ÉTHÉRÉE cultive une couture silencieuse : celle
                qui se remarque moins qu'elle ne se ressent.
              </p>
              <p>
                De la première toile au dernier point, chaque pièce naît entre les mains de nos
                douze artisans d'art. Nous choisissons des matières sourcées en Europe, dessinons
                des lignes qui traversent les saisons et prenons le temps d'un essayage, d'une
                retouche, d'un détail.
              </p>
              <p>
                Notre promesse tient en trois mots — justesse, durée, discrétion — et dans cette
                élégance qui n'appartient qu'à vous.
              </p>
            </div>

            <div className="stats" ref={statsRef} data-reveal data-delay="0.16">
              {STATS.map((stat) => (
                <div
                  className="stat"
                  key={stat.label}
                  role="img"
                  aria-label={`${stat.value}${stat.suffix ?? ''} ${stat.label}`}
                >
                  <span className="stat__value" aria-hidden="true">
                    <CountUp
                      value={stat.value}
                      suffix={stat.suffix}
                      reduced={reduced}
                      start={statsStarted}
                    />
                  </span>
                  <span className="stat__label" aria-hidden="true">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="maison__actions" data-reveal data-delay="0.22">
              <button
                type="button"
                className="text-link"
                onClick={() => scrollToSection('atelier', -64)}
              >
                Entrer dans l'atelier
                <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <a className="maison__signature" href="mailto:conciergerie@etheree.fr">
                <span>Prise de rendez-vous privée</span>
                <em>conciergerie@etheree.fr</em>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
