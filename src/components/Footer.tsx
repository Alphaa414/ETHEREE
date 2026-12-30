import { ArrowUp } from 'lucide-react';
import { NAV_LINKS } from '../data/navigation';
import { scrollToSection, scrollToTop } from '../lib/smooth';
import { useStore } from '../store/useStore';

export default function Footer() {
  const openSearch = useStore((state) => state.openSearch);

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <a
              href="#top"
              className="footer__logo"
              aria-label="ÉTHÉRÉE — retour en haut de page"
              onClick={(event) => {
                event.preventDefault();
                scrollToTop();
              }}
            >
              ÉTHÉRÉE
            </a>
            <p className="footer__tagline">Maison de Couture — Paris, depuis 1987</p>
            <p className="footer__desc">
              Une couture de l'ombre et de la lumière, façonnée à la main au cœur du Marais.
            </p>
            <div className="footer__socials">
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="ÉTHÉRÉE sur Instagram"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href="https://www.pinterest.com"
                target="_blank"
                rel="noreferrer"
                aria-label="ÉTHÉRÉE sur Pinterest"
              >
                <span className="footer__social-letter" aria-hidden="true">
                  P
                </span>
                <span>Pinterest</span>
              </a>
            </div>
          </div>

          <div className="footer__col">
            <h3>La Maison</h3>
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(link.id, -64);
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h3>Services</h3>
            <ul>
              <li>
                <a href="mailto:conciergerie@etheree.fr">Prendre rendez-vous</a>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('atelier', -64)}>
                  Atelier sur mesure
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('collection', -64)}>
                  Livraison & retours
                </button>
              </li>
              <li>
                <button type="button" onClick={openSearch}>
                  Rechercher une pièce
                </button>
              </li>
            </ul>
          </div>

          <div className="footer__col footer__col--address">
            <h3>Atelier &amp; Salon</h3>
            <address>
              18 rue de Bretagne
              <br />
              75003 Paris, France
            </address>
            <p className="footer__hours">
              Sur rendez-vous
              <br />
              Du mardi au samedi — 11h à 19h
            </p>
            <a href="mailto:conciergerie@etheree.fr" className="footer__mail">
              conciergerie@etheree.fr
            </a>
          </div>
        </div>

        <div className="footer__giant" aria-hidden="true">
          ÉTHÉRÉE
        </div>

        <div className="footer__bottom">
          <span>© 2026 ÉTHÉRÉE — Maison de Couture, Paris. Tous droits réservés.</span>
          <div className="footer__legal" aria-label="Informations légales">
            <span>Mentions légales</span>
            <i aria-hidden="true" />
            <span>Confidentialité</span>
            <i aria-hidden="true" />
            <span>CGV</span>
          </div>
          <div className="footer__bottom-right">
            <span>Paris · FR — EUR €</span>
            <button type="button" className="footer__top-btn" onClick={scrollToTop}>
              Haut de page
              <ArrowUp size={13} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
