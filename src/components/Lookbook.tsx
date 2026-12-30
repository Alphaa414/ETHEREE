import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { LOOKBOOK } from '../data/content';
import { scrollToSection } from '../lib/smooth';
import { useStore } from '../store/useStore';

export default function Lookbook() {
  const openLightbox = useStore((state) => state.openLightbox);
  const lead = LOOKBOOK[0]!;
  const second = LOOKBOOK[1]!;
  const third = LOOKBOOK[2]!;
  const detail = LOOKBOOK[3]!;
  const portraits = [lead, second, third];

  return (
    <section id="lookbook" className="lookbook section" aria-labelledby="lookbook-title">
      <div className="container">
        <div className="section-head">
          <div className="section-head__lead" data-reveal>
            <p className="eyebrow">
              <span className="eyebrow__num">03</span>
              Le Lookbook
            </p>
            <h2 id="lookbook-title" className="display">
              Portraits d'une <em>nuit</em>
            </h2>
          </div>
          <div className="section-head__aside" data-reveal data-delay="0.12">
            <p>
              Campagne N° 07 — entre les toits du Marais, une porte ouverte sur la Tour Eiffel et
              les ors du Palais Garnier. Une nuit parisienne, racontée en quatre tableaux.
            </p>
            <span className="section-head__note">Photographies — Paris, 2026</span>
          </div>
        </div>

        <div className="lookbook__grid">
          {portraits.map((entry, index) => (
            <figure
              className={`lookbook__item lookbook__item--${index + 1}`}
              key={entry.id}
              data-reveal
              data-delay={String(index * 0.09)}
              data-reveal-y="42"
            >
              <button
                type="button"
                className="lookbook__media"
                onClick={() => openLightbox(index)}
                data-cursor="Agrandir"
                aria-label={`Agrandir le tableau ${index + 1} — ${entry.title}`}
              >
                <span className="parallax-frame">
                  <img
                    src={entry.image}
                    alt={entry.alt}
                    loading="lazy"
                    decoding="async"
                    data-parallax="0.055"
                  />
                </span>
                <span className="lookbook__num" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="lookbook__expand" aria-hidden="true">
                  <Maximize2 size={14} strokeWidth={1.4} />
                </span>
              </button>
              <figcaption className="lookbook__caption">
                <div className="lookbook__caption-head">
                  <h3>{entry.title}</h3>
                  <span>{entry.place}</span>
                </div>
                <p>{entry.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="lookbook__bottom">
          <figure className="lookbook__detail" data-reveal data-reveal-y="38">
            <button
              type="button"
              className="lookbook__media lookbook__media--wide"
              onClick={() => openLightbox(3)}
              data-cursor="Agrandir"
              aria-label={`Agrandir le tableau 4 — ${detail.title}`}
            >
              <span className="parallax-frame">
                <img
                  src={detail.image}
                  alt={detail.alt}
                  loading="lazy"
                  decoding="async"
                  data-parallax="0.045"
                />
              </span>
              <span className="lookbook__num" aria-hidden="true">
                04
              </span>
              <span className="lookbook__expand" aria-hidden="true">
                <Maximize2 size={14} strokeWidth={1.4} />
              </span>
            </button>
            <figcaption className="lookbook__caption lookbook__caption--row">
              <div className="lookbook__caption-head">
                <h3>{detail.title}</h3>
                <span>{detail.place}</span>
              </div>
              <p>{detail.caption}</p>
            </figcaption>
          </figure>

          <aside className="lookbook__note" data-reveal data-delay="0.12">
            <span className="lookbook__quote-mark" aria-hidden="true">
              “
            </span>
            <blockquote>
              <p>
                La nuit ne se porte pas.
                <br />
                Elle se <em>traverse</em>.
              </p>
            </blockquote>
            <span className="lookbook__note-rule" aria-hidden="true" />
            <p className="lookbook__note-text">
              Manteaux sculptés, robes de cérémonie, tailleurs de lumière : chaque silhouette de la
              collection Nocturne a été pensée pour entrer dans la nuit avec assurance.
            </p>
            <button
              type="button"
              className="text-link"
              onClick={() => scrollToSection('atelier', -64)}
            >
              Composer votre pièce
              <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
