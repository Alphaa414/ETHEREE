import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { ArrowUpRight, Mail, X } from 'lucide-react';
import { NAV_LINKS } from '../data/navigation';
import { useDialog } from '../hooks/useDialog';
import { scrollToSection } from '../lib/smooth';
import { useStore } from '../store/useStore';

const listVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.065, delayChildren: 0.14, duration: 0.35 },
  },
  exit: { opacity: 0, transition: { duration: 0.28, delay: 0.05 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: 18, transition: { duration: 0.24 } },
};

export default function MobileMenu() {
  const menuOpen = useStore((state) => state.menuOpen);
  const closeMenu = useStore((state) => state.closeMenu);
  const openSearch = useStore((state) => state.openSearch);
  const ref = useDialog<HTMLDivElement>(menuOpen, closeMenu);

  const go = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    closeMenu();
    window.setTimeout(() => scrollToSection(id, -60), 260);
  };

  return createPortal(
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          ref={ref}
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu principal"
          variants={listVariants}
          initial="hidden"
          animate="show"
          exit="exit"
        >
          <div className="mobile-menu__glow" aria-hidden="true" />
          <div className="mobile-menu__top">
            <span className="mobile-menu__eyebrow">ÉTHÉRÉE — Paris</span>
            <button
              type="button"
              className="icon-btn icon-btn--light"
              onClick={closeMenu}
              aria-label="Fermer le menu"
              data-autofocus
            >
              <X size={20} strokeWidth={1.4} />
            </button>
          </div>

          <nav className="mobile-menu__nav" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => (
              <motion.a
                key={link.id}
                href={`#${link.id}`}
                className="mobile-menu__link"
                variants={itemVariants}
                onClick={go(link.id)}
              >
                <span className="mobile-menu__index">{link.index}</span>
                <span className="mobile-menu__label">{link.label}</span>
                <ArrowUpRight size={26} strokeWidth={1} aria-hidden="true" />
              </motion.a>
            ))}
          </nav>

          <motion.div className="mobile-menu__footer" variants={itemVariants}>
            <button
              type="button"
              className="mobile-menu__search"
              onClick={() => {
                closeMenu();
                window.setTimeout(() => openSearch(), 280);
              }}
            >
              Rechercher une pièce
            </button>
            <div className="mobile-menu__contact">
              <a href="mailto:conciergerie@etheree.fr">
                <Mail size={15} strokeWidth={1.5} aria-hidden="true" />
                conciergerie@etheree.fr
              </a>
              <span>18 rue de Bretagne, Paris 3e</span>
            </div>
            <div className="mobile-menu__socials">
              <a href="https://www.instagram.com" target="_blank" rel="noreferrer">
                Instagram
              </a>
              <a href="https://www.pinterest.com" target="_blank" rel="noreferrer">
                Pinterest
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
