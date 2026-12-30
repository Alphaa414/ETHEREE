import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Gem, Plus, Scissors, Truck } from 'lucide-react';
import { SERVICE_PILLARS } from '../data/content';
import {
  CATEGORIES,
  PRODUCTS,
  formatEuro,
  type Category,
  type Product,
} from '../data/products';
import { scrollToSection } from '../lib/smooth';
import { useStore } from '../store/useStore';

type Filter = 'Tout' | Category;

const PILLAR_ICONS = [Scissors, Truck, Gem];

function ProductCard({
  product,
  index,
  onPreview,
  onQuickAdd,
}: {
  product: Product;
  index: number;
  onPreview: (id: string) => void;
  onQuickAdd: (product: Product) => void;
}) {
  const offset = index % 3 === 1;
  return (
    <motion.article
      layout
      className={`product-card ${offset ? 'product-card--offset' : ''}`}
      initial={{ opacity: 0, y: 28, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.97 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="product-card__visual">
        <button
          type="button"
          className="product-card__media"
          onClick={() => onPreview(product.id)}
          aria-label={`Aperçu rapide — ${product.name}`}
          data-cursor="Voir"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <span className="product-card__shade" aria-hidden="true" />
          <span className="product-card__cta" aria-hidden="true">
            Aperçu rapide
            <ArrowUpRight size={14} strokeWidth={1.6} />
          </span>
        </button>

        {product.badge && <span className="product-card__badge">{product.badge}</span>}

        <button
          type="button"
          className="product-card__quick"
          onClick={() => onQuickAdd(product)}
          aria-label={`Ajout rapide au sac — ${product.name}, taille ${product.defaultSize}`}
          title={`Ajout rapide — taille ${product.defaultSize}`}
        >
          <Plus size={18} strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>

      <div className="product-card__info">
        <div className="product-card__row">
          <h3 className="product-card__name">
            <button type="button" onClick={() => onPreview(product.id)}>
              {product.name}
            </button>
          </h3>
          <span className="product-card__price">{formatEuro(product.price)}</span>
        </div>
        <p className="product-card__sub">
          <span className="product-card__ref">{product.ref}</span>
          <span className="product-card__material">{product.material}</span>
          <span
            className="product-card__dot"
            style={{ backgroundColor: product.colorHex }}
            aria-hidden="true"
          />
          <span className="product-card__color">{product.colorName}</span>
        </p>
      </div>
    </motion.article>
  );
}

export default function Collection() {
  const [filter, setFilter] = useState<Filter>('Tout');
  const openQuickView = useStore((state) => state.openQuickView);
  const addToCart = useStore((state) => state.addToCart);
  const openCart = useStore((state) => state.openCart);

  const filtered = useMemo(
    () => (filter === 'Tout' ? PRODUCTS : PRODUCTS.filter((product) => product.category === filter)),
    [filter],
  );

  const handleQuickAdd = (product: Product) => {
    addToCart({
      key: `product-${product.id}-${product.defaultSize}`,
      productId: product.id,
      name: product.name,
      subtitle: product.material,
      price: product.price,
      image: product.image,
      size: product.defaultSize,
    });
    openCart();
  };

  return (
    <section id="collection" className="collection section" aria-labelledby="collection-title">
      <div className="container">
        <div className="section-head">
          <div className="section-head__lead" data-reveal>
            <p className="eyebrow">
              <span className="eyebrow__num">01</span>
              La Collection
            </p>
            <h2 id="collection-title" className="display">
              L'allure <em>Nocturne</em>
            </h2>
          </div>
          <div className="section-head__aside" data-reveal data-delay="0.12">
            <p>
              Six pièces façonnées comme des bijoux : matières nobles, lignes architecturales et
              détails joailliers. Choisissez votre pièce, ou créez celle qui n'existe qu'une fois.
            </p>
            <button
              type="button"
              className="text-link"
              onClick={() => scrollToSection('atelier', -64)}
            >
              Composer une robe sur mesure
              <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="collection__bar" data-reveal data-delay="0.16">
          <div className="filters" role="group" aria-label="Filtrer les pièces par catégorie">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter ${filter === category ? 'is-active' : ''}`}
                onClick={() => setFilter(category)}
                aria-pressed={filter === category}
              >
                {category === 'Tout' ? 'Toutes les pièces' : category}
              </button>
            ))}
          </div>
          <span className="collection__count" aria-live="polite">
            {String(filtered.length).padStart(2, '0')} {filtered.length > 1 ? 'pièces' : 'pièce'}
          </span>
        </div>

        <div className="collection__grid" data-reveal data-reveal-y="24">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onPreview={openQuickView}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="service-strip" data-reveal>
          {SERVICE_PILLARS.map((pillar, index) => {
            const Icon = PILLAR_ICONS[index] ?? Gem;
            return (
              <div className="service-strip__item" key={pillar.id}>
                <span className="service-strip__icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.2} />
                </span>
                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
