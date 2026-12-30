import { Check, Star } from 'lucide-react';
import { REVIEWS } from '../data/content';

function Stars({ label }: { label: string }) {
  return (
    <span className="stars" role="img" aria-label={label}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} size={13} strokeWidth={1.2} fill="currentColor" aria-hidden="true" />
      ))}
    </span>
  );
}

export default function Testimonials() {
  return (
    <section id="avis" className="testimonials section" aria-labelledby="reviews-title">
      <div className="testimonials__glow" aria-hidden="true" />
      <div className="container">
        <div className="testimonials__head">
          <div data-reveal>
            <p className="eyebrow eyebrow--gold">
              <span className="eyebrow__num">05</span>
              Le mot des clientes
            </p>
            <h2 id="reviews-title" className="display display--light">
              Elles portent <em>ÉTHÉRÉE</em>
            </h2>
          </div>
          <div className="testimonials__score" data-reveal data-delay="0.1">
            <Stars label="Note moyenne : 4,9 étoiles sur 5" />
            <p>
              <strong>4,9</strong>
              <span>/ 5</span>
              <i aria-hidden="true" />
              1 248 avis vérifiés
            </p>
          </div>
        </div>

        <div className="testimonials__grid">
          {REVIEWS.map((review, index) => (
            <figure
              className="review"
              key={review.id}
              data-reveal
              data-delay={String(index * 0.09)}
              data-reveal-y="32"
            >
              <span className="review__mark" aria-hidden="true">
                “
              </span>
              <div className="review__top">
                <Stars label="Note : 5 étoiles sur 5" />
                <span className="review__verified">
                  <Check size={11} strokeWidth={2} aria-hidden="true" />
                  Achat vérifié
                </span>
              </div>
              <blockquote>
                <p>{review.quote}</p>
              </blockquote>
              <figcaption className="review__author">
                <span className="review__avatar" aria-hidden="true">
                  {review.initials}
                </span>
                <span className="review__identity">
                  <strong>{review.name}</strong>
                  <small>{review.city}</small>
                </span>
                <span className="review__piece">{review.piece}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="testimonials__foot" data-reveal>
          <p>
            <span>Service conciergerie</span> — Une question avant de choisir ? Nos conseillères
            vous répondent du mardi au samedi, de 11h à 19h.
          </p>
          <a href="mailto:conciergerie@etheree.fr" className="text-link text-link--gold">
            Écrire à la conciergerie
          </a>
        </div>
      </div>
    </section>
  );
}
