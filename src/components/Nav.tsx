import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag } from 'lucide-react';
import { NAV_LINKS } from '../data/navigation';
import { scrollToSection, scrollToTop } from '../lib/smooth';
import { selectCartCount, useStore } from '../store/useStore';
import MobileMenu from './MobileMenu';

export default function Nav() {
  const entered = useStore((state) => state.entered);
  const cartCount = useStore(selectCartCount);
  const openCart = useStore((state) => state.openCart);
  const openSearch = useStore((state) => state.openSearch);
  const menuOpen = useStore((state) => state.menuOpen);
  const openMenu = useStore((state) => state.openMenu);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    let raf = 0;
    const update = () => {
      setScrolled(window.scrollY > 36);
      const marker = window.innerHeight * 0.42;
      let current = '';
      for (const link of NAV_LINKS) {
        const node = document.getElementById(link.id);
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        if (rect.top <= marker && rect.bottom > marker) {
          current = link.id;
          break;
        }
      }
      setActive((previous) => (previous === current ? previous : current));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const go = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(id, -64);
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${entered ? 'is-entered' : ''}`}>
        <div className="nav__inner">
          <nav className="nav__links" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`nav__link ${active === link.id ? 'is-active' : ''}`}
                onClick={go(link.id)}
                aria-current={active === link.id ? 'true' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href="#top"
            className="nav__logo"
            aria-label="ÉTHÉRÉE — Maison de Couture, revenir en haut de page"
            onClick={(event) => {
              event.preventDefault();
              scrollToTop();
            }}
          >
            <span className="nav__logo-main">ÉTHÉRÉE</span>
            <span className="nav__logo-sub">Maison de Couture — Paris</span>
          </a>

          <div className="nav__utils">
            <button
              type="button"
              className="nav__util nav__search-btn"
              onClick={openSearch}
              aria-label="Rechercher une pièce"
            >
              <Search size={17} strokeWidth={1.5} aria-hidden="true" />
              <span className="nav__util-label">Recherche</span>
            </button>
            <button
              type="button"
              className="nav__util"
              onClick={openCart}
              aria-label={`Ouvrir le sac, ${cartCount} article${cartCount > 1 ? 's' : ''}`}
            >
              <ShoppingBag size={17} strokeWidth={1.5} aria-hidden="true" />
              <span className="nav__util-label">Sac</span>
              <span className="nav__count" key={cartCount}>
                {String(cartCount).padStart(2, '0')}
              </span>
            </button>
            <button
              type="button"
              className="nav__burger"
              onClick={openMenu}
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
            >
              <span className="nav__burger-label">Menu</span>
              <Menu size={20} strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu />
    </>
  );
}
