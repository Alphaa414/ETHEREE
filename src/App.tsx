import { useEffect } from 'react';
import Atelier from './components/Atelier';
import CartDrawer from './components/CartDrawer';
import Collection from './components/Collection';
import Cursor from './components/Cursor';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Lightbox from './components/Lightbox';
import Lookbook from './components/Lookbook';
import Maison from './components/Maison';
import Marquee from './components/Marquee';
import Nav from './components/Nav';
import Newsletter from './components/Newsletter';
import Preloader from './components/Preloader';
import QuickView from './components/QuickView';
import SearchOverlay from './components/SearchOverlay';
import Testimonials from './components/Testimonials';
import { useReducedMotion, useSmoothScroll } from './hooks/useEnvironment';
import { useSiteReveals } from './hooks/useSiteReveals';
import { setScrollLock } from './lib/smooth';
import { useStore } from './store/useStore';

export default function App() {
  const reduced = useReducedMotion();
  useSmoothScroll(reduced);

  const entered = useStore((state) => state.entered);
  const cartOpen = useStore((state) => state.cartOpen);
  const searchOpen = useStore((state) => state.searchOpen);
  const quickViewId = useStore((state) => state.quickViewId);
  const menuOpen = useStore((state) => state.menuOpen);
  const lightboxIndex = useStore((state) => state.lightboxIndex);

  const overlayOpen =
    cartOpen || searchOpen || Boolean(quickViewId) || menuOpen || lightboxIndex !== null;

  // Lock the page while any overlay is open, and while the preloader curtain is down.
  useEffect(() => {
    setScrollLock('overlay', overlayOpen);
    return () => setScrollLock('overlay', false);
  }, [overlayOpen]);

  useEffect(() => {
    setScrollLock('preloader', !entered);
  }, [entered]);

  useEffect(
    () => () => {
      setScrollLock('preloader', false);
      setScrollLock('overlay', false);
    },
    [],
  );

  useSiteReveals(entered, reduced);

  return (
    <div className="app">
      <a href="#collection" className="skip-link">
        Aller à la collection
      </a>

      <Preloader />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Nav />

      <main>
        <Hero />
        <Marquee />
        <Collection />
        <Atelier />
        <Lookbook />
        <Maison />
        <Testimonials />
        <Newsletter />
      </main>

      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <QuickView />
      <Lightbox />
    </div>
  );
}
