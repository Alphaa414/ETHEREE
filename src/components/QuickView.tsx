import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Lock, Minus, Plus, Truck, X } from 'lucide-react';
import { formatEuro, getProduct } from '../data/products';
import { useDialog } from '../hooks/useDialog';
import { useStore } from '../store/useStore';

export default function QuickView() {
  const quickViewId = useStore((state) => state.quickViewId);
  const closeQuickView = useStore((state) => state.closeQuickView);
  const addToCart = useStore((state) => state.addToCart);
  const openCart = useStore((state) => state.openCart);
  const product = getProduct(quickViewId);

  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(false);
  const active = Boolean(product);
  const ref = useDialog<HTMLDivElement>(active, closeQuickView);

  useEffect(() => {
    if (!product) return;
    setSize('');
    setQty(1);
    setError(false);
  }, [product?.id]);

  const handleAdd = () => {
    if (!product) return;
    if (!size) {
      setError(true);
      return;
    }
    addToCart(
      {
        key: `product-${product.id}-${size}`,
        productId: product.id,
        name: product.name,
        subtitle: product.material,
        price: product.price,
        image: product.image,
        size,
      },
      qty,
    );
    openCart();
  };

  return createPortal(
    <AnimatePresence>
      {product && (
        <motion.div
          ref={ref}
          className="quickview"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeQuickView();
          }}
        >
          <motion.div
            className="quickview__panel"
            initial={{ opacity: 0, y: 30, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              type="button"
              className="icon-btn quickview__close"
              onClick={closeQuickView}
              aria-label="Fermer l'aperçu"
              data-autofocus
            >
              <X size={19} strokeWidth={1.4} />
            </button>

            <div className="quickview__media">
              <img src={product.image} alt={product.name} draggable={false} />
              {product.badge && <span className="quickview__badge">{product.badge}</span>}
              <span className="quickview__ref">{product.ref}</span>
            </div>

            <div className="quickview__content">
              <p className="quickview__eyebrow">
                {product.category} <i aria-hidden="true" /> Collection N° 07
              </p>
              <h2 id="quickview-title" className="quickview__title">
                {product.name}
              </h2>
              <p className="quickview__price">{formatEuro(product.price)}</p>

              <p className="quickview__desc">{product.description}</p>

              <p className="quickview__color">
                <span
                  className="quickview__color-dot"
                  style={{ backgroundColor: product.colorHex }}
                  aria-hidden="true"
                />
                Teinte — {product.colorName}
                <i aria-hidden="true" />
                {product.material}
              </p>

              <div className="quickview__sizes">
                <div className="quickview__label-row">
                  <span className="quickview__label" id="quickview-size-label">
                    Taille
                  </span>
                  <span className="quickview__hint">Tailles françaises — le 38 correspond à un M</span>
                </div>
                <div
                  className={`size-options ${error ? 'has-error' : ''}`}
                  role="group"
                  aria-labelledby="quickview-size-label"
                >
                  {product.sizes.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`size-chip ${size === option ? 'is-active' : ''}`}
                      onClick={() => {
                        setSize(option);
                        setError(false);
                      }}
                      aria-pressed={size === option}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                <p className={`quickview__error ${error ? 'is-visible' : ''}`} role="alert">
                  Veuillez choisir une taille pour ajouter cette pièce au sac.
                </p>
              </div>

              <div className="quickview__buy">
                <div className="qty qty--large" role="group" aria-label="Quantité">
                  <button
                    type="button"
                    onClick={() => setQty((value) => Math.max(1, value - 1))}
                    disabled={qty <= 1}
                    aria-label="Diminuer la quantité"
                  >
                    <Minus size={14} strokeWidth={1.6} />
                  </button>
                  <span aria-live="polite">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((value) => Math.min(9, value + 1))}
                    disabled={qty >= 9}
                    aria-label="Augmenter la quantité"
                  >
                    <Plus size={14} strokeWidth={1.6} />
                  </button>
                </div>
                <button type="button" className="btn btn--ink quickview__add" onClick={handleAdd}>
                  Ajouter au sac — {formatEuro(product.price * qty)}
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              <ul className="quickview__perks">
                <li>
                  <Truck size={15} strokeWidth={1.4} aria-hidden="true" />
                  Livraison signature offerte dès 2 500 € — expédition sous 48 h
                </li>
                <li>
                  <Lock size={14} strokeWidth={1.4} aria-hidden="true" />
                  Paiement sécurisé · Retours offerts sous 14 jours
                </li>
              </ul>

              <details className="quickview__more">
                <summary>
                  Détails, matières &amp; entretien
                  <Plus size={15} strokeWidth={1.5} aria-hidden="true" />
                </summary>
                <dl>
                  {product.details.map((detail) => (
                    <div key={detail.label}>
                      <dt>{detail.label}</dt>
                      <dd>{detail.value}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
