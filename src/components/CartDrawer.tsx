import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { formatEuro } from '../data/products';
import { useDialog } from '../hooks/useDialog';
import { scrollToSection } from '../lib/smooth';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  selectCartCount,
  selectSubtotal,
  useStore,
} from '../store/useStore';

type Step = 'bag' | 'checkout' | 'done';

interface OrderInfo {
  number: string;
  email: string;
  firstName: string;
}

const INITIAL_FORM = {
  email: '',
  name: '',
  address: '',
  city: '',
  zip: '',
  country: 'France',
};

function BespokeThumb({ hex }: { hex: string }) {
  return (
    <div
      className="bespoke-thumb"
      style={{ background: `linear-gradient(155deg, ${hex} 0%, #100d0c 130%)` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 88">
        <path
          d="M32 8 C27 8 24 12 24 17 C24 20 25.5 22.5 28 24 C21.5 28 19.5 36 21.5 44 C23.5 54 16 68 9 81 H55 C48 68 40.5 54 42.5 44 C44.5 36 42.5 28 36 24 C38.5 22.5 40 20 40 17 C40 12 37 8 32 8 Z"
          fill="rgba(255,246,232,0.82)"
        />
      </svg>
      <span>Sur mesure</span>
    </div>
  );
}

export default function CartDrawer() {
  const cartOpen = useStore((state) => state.cartOpen);
  const cart = useStore((state) => state.cart);
  const cartCount = useStore(selectCartCount);
  const subtotal = useStore(selectSubtotal);
  const closeCart = useStore((state) => state.closeCart);
  const updateQty = useStore((state) => state.updateQty);
  const removeItem = useStore((state) => state.removeItem);
  const clearCart = useStore((state) => state.clearCart);

  const [step, setStep] = useState<Step>('bag');
  const [form, setForm] = useState(INITIAL_FORM);
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const ref = useDialog<HTMLElement>(cartOpen, closeCart);

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);

  // Reset the flow after the closing animation when the drawer is dismissed.
  useEffect(() => {
    if (cartOpen) return;
    const timer = window.setTimeout(() => {
      setStep('bag');
      setOrder(null);
      setForm(INITIAL_FORM);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [cartOpen]);

  useEffect(() => {
    if (!cartOpen) return;
    bodyRef.current?.scrollTo({ top: 0 });
    if (step === 'checkout') {
      const timer = window.setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 120);
      return () => window.clearTimeout(timer);
    }
    if (step === 'done') {
      const timer = window.setTimeout(
        () => continueRef.current?.focus({ preventScroll: true }),
        350,
      );
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [step, cartOpen]);

  const goToSection = (id: string) => {
    closeCart();
    window.setTimeout(() => scrollToSection(id, -64), 360);
  };

  const handleConfirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const firstName = form.name.trim().split(/\s+/)[0] || 'à vous';
    const number = `ETH-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    setOrder({ number, email: form.email.trim(), firstName });
    setStep('done');
    clearCart();
  };

  const updateField = (field: keyof typeof INITIAL_FORM) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const heading =
    step === 'bag' ? (
      <>
        Votre Sac
        {cartCount > 0 && (
          <span className="cart__heading-count">
            {String(cartCount).padStart(2, '0')}
          </span>
        )}
      </>
    ) : step === 'checkout' ? (
      'Livraison'
    ) : (
      'Merci.'
    );

  const eyebrow =
    step === 'bag'
      ? 'Votre sélection'
      : step === 'checkout'
        ? 'Étape finale — Commande'
        : `Commande ${order?.number ?? ''}`;

  return createPortal(
    <>
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            key="cart-backdrop"
            className="overlay-backdrop overlay-backdrop--cart"
            onClick={closeCart}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <motion.aside
            key="cart-panel"
            ref={ref}
            className="cart"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="cart__head">
              <div>
                <p className="cart__eyebrow">{eyebrow}</p>
                <h2 id="cart-title" className="cart__title">
                  {heading}
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={closeCart}
                aria-label="Fermer le sac"
                data-autofocus
              >
                <X size={20} strokeWidth={1.4} />
              </button>
            </header>

            <div className="cart__body" ref={bodyRef}>
              {step === 'bag' && cart.length === 0 && (
                <div className="cart-empty">
                  <span className="cart-empty__icon" aria-hidden="true">
                    <ShoppingBag size={28} strokeWidth={1} />
                  </span>
                  <h3>Votre sac est encore silencieux.</h3>
                  <p>
                    Découvrez les pièces de la collection Nocturne ou composez la robe qui
                    n'appartient qu'à vous.
                  </p>
                  <div className="cart-empty__actions">
                    <button
                      type="button"
                      className="btn btn--ink"
                      onClick={() => goToSection('collection')}
                    >
                      Découvrir la collection
                      <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="text-link text-link--ink"
                      onClick={() => goToSection('atelier')}
                    >
                      Créer ma robe sur mesure
                      <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {step === 'bag' && cart.length > 0 && (
                <>
                  <div className="cart__shipping">
                    <div className="cart__shipping-text">
                      <Truck size={16} strokeWidth={1.4} aria-hidden="true" />
                      {remaining > 0 ? (
                        <p>
                          Plus que <strong>{formatEuro(remaining)}</strong> pour la livraison
                          signature offerte.
                        </p>
                      ) : (
                        <p>
                          <strong>Livraison signature offerte.</strong> Votre écrin est préparé
                          avec soin.
                        </p>
                      )}
                    </div>
                    <div
                      className="cart__progress"
                      role="progressbar"
                      aria-label="Progression vers la livraison offerte"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress * 100)}
                    >
                      <span style={{ width: `${Math.round(progress * 100)}%` }} />
                    </div>
                  </div>

                  <ul className="cart__items">
                    <AnimatePresence initial={false}>
                      {cart.map((item) => (
                        <motion.li
                          key={item.key}
                          className="cart-item"
                          layout
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 26, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                          transition={{ duration: 0.32, ease: 'easeOut' }}
                        >
                          <div className="cart-item__thumb">
                            {item.bespoke ? (
                              <BespokeThumb hex={item.bespoke.colorHex} />
                            ) : (
                              <img src={item.image} alt={item.name} loading="lazy" />
                            )}
                          </div>
                          <div className="cart-item__info">
                            <div className="cart-item__top">
                              <h3>{item.name}</h3>
                              <button
                                type="button"
                                className="cart-item__remove"
                                onClick={() => removeItem(item.key)}
                                aria-label={`Retirer ${item.name} du sac`}
                              >
                                <X size={15} strokeWidth={1.4} />
                              </button>
                            </div>
                            <p className="cart-item__meta">{item.subtitle}</p>
                            {item.bespoke && (
                              <p className="cart-item__tags">
                                <span>{item.bespoke.silhouetteName}</span>
                                <span>{item.bespoke.fabricName}</span>
                                <span>{item.bespoke.colorName}</span>
                                {item.bespoke.train && <span>Traîne</span>}
                              </p>
                            )}
                            <p className="cart-item__size">Taille {item.size}</p>
                            <div className="cart-item__row">
                              <div className="qty" role="group" aria-label={`Quantité pour ${item.name}`}>
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.key, item.qty - 1)}
                                  aria-label={`Diminuer la quantité de ${item.name}`}
                                >
                                  <Minus size={12} strokeWidth={1.6} />
                                </button>
                                <span aria-live="polite">{item.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.key, item.qty + 1)}
                                  disabled={item.qty >= 9}
                                  aria-label={`Augmenter la quantité de ${item.name}`}
                                >
                                  <Plus size={12} strokeWidth={1.6} />
                                </button>
                              </div>
                              <span className="cart-item__price">
                                {formatEuro(item.price * item.qty)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" className="checkout" onSubmit={handleConfirm}>
                  <div className="checkout__intro">
                    <p>
                      Votre commande de <strong>{formatEuro(total)}</strong> comprend la livraison
                      signature {shipping === 0 ? 'offerte' : `(${formatEuro(shipping)})`} et
                      l'emballage écrin ÉTHÉRÉE.
                    </p>
                  </div>

                  <fieldset className="checkout__group">
                    <legend>Coordonnées</legend>
                    <label className="field field--full">
                      <span>Adresse e-mail</span>
                      <input
                        ref={emailRef}
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="vous@exemple.fr"
                        value={form.email}
                        onChange={updateField('email')}
                        required
                      />
                    </label>
                    <label className="field field--full">
                      <span>Nom complet</span>
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        placeholder="Camille Dupont"
                        value={form.name}
                        onChange={updateField('name')}
                        required
                      />
                    </label>
                  </fieldset>

                  <fieldset className="checkout__group">
                    <legend>Adresse de livraison</legend>
                    <label className="field field--full">
                      <span>Adresse</span>
                      <input
                        type="text"
                        name="address"
                        autoComplete="street-address"
                        placeholder="12 rue de Bretagne"
                        value={form.address}
                        onChange={updateField('address')}
                        required
                      />
                    </label>
                    <div className="checkout__row">
                      <label className="field">
                        <span>Code postal</span>
                        <input
                          type="text"
                          name="zip"
                          autoComplete="postal-code"
                          placeholder="75003"
                          value={form.zip}
                          onChange={updateField('zip')}
                          minLength={4}
                          required
                        />
                      </label>
                      <label className="field">
                        <span>Ville</span>
                        <input
                          type="text"
                          name="city"
                          autoComplete="address-level2"
                          placeholder="Paris"
                          value={form.city}
                          onChange={updateField('city')}
                          required
                        />
                      </label>
                    </div>
                    <label className="field field--full">
                      <span>Pays</span>
                      <select name="country" value={form.country} onChange={updateField('country')}>
                        <option>France</option>
                        <option>Belgique</option>
                        <option>Suisse</option>
                        <option>Luxembourg</option>
                        <option>Italie</option>
                        <option>Royaume-Uni</option>
                        <option>États-Unis</option>
                      </select>
                    </label>
                  </fieldset>

                  <div className="checkout__payment">
                    <Lock size={15} strokeWidth={1.4} aria-hidden="true" />
                    <p>
                      <strong>Paiement sécurisé</strong>
                      Carte bancaire, Apple Pay ou virement — réglé à l'expédition de votre pièce.
                    </p>
                  </div>
                  <p className="checkout__demo">
                    Démonstration : aucune transaction réelle ne sera effectuée.
                  </p>
                </form>
              )}

              {step === 'done' && order && (
                <div className="cart-done">
                  <motion.span
                    className="cart-done__icon"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 16 }}
                    aria-hidden="true"
                  >
                    <Check size={30} strokeWidth={1.4} />
                  </motion.span>
                  <p className="cart-done__eyebrow">Commande confirmée</p>
                  <h3>Merci, {order.firstName}.</h3>
                  <p className="cart-done__text">
                    Votre commande <strong>{order.number}</strong> est confirmée. Un courriel de
                    confirmation vient d'être envoyé à <strong>{order.email}</strong>.
                  </p>
                  <div className="cart-done__note">
                    <Sparkles size={16} strokeWidth={1.4} aria-hidden="true" />
                    <span>
                      Nos artisans préparent votre écrin. Vous recevrez un lien de suivi sous
                      48 heures.
                    </span>
                  </div>
                  <p className="checkout__demo">
                    Démonstration : aucune transaction réelle n'a été effectuée.
                  </p>
                </div>
              )}
            </div>

            {step === 'bag' && cart.length > 0 && (
              <footer className="cart__footer">
                <div className="cart__summary">
                  <div>
                    <span>Sous-total</span>
                    <span>{formatEuro(subtotal)}</span>
                  </div>
                  <div>
                    <span>Livraison signature</span>
                    <span>{shipping === 0 ? 'Offerte' : formatEuro(shipping)}</span>
                  </div>
                  <div className="cart__summary-total">
                    <span>Total TTC</span>
                    <strong>{formatEuro(total)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn--ink cart__primary"
                  onClick={() => setStep('checkout')}
                >
                  Passer commande
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <p className="cart__reassurance">
                  <Lock size={12} strokeWidth={1.4} aria-hidden="true" />
                  Paiement sécurisé · Retours offerts sous 14 jours
                </p>
              </footer>
            )}

            {step === 'checkout' && (
              <footer className="cart__footer">
                <button
                  type="submit"
                  form="checkout-form"
                  className="btn btn--gold cart__primary"
                >
                  Confirmer la commande — {formatEuro(total)}
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button type="button" className="cart__back" onClick={() => setStep('bag')}>
                  <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                  Retour au sac
                </button>
              </footer>
            )}

            {step === 'done' && (
              <footer className="cart__footer">
                <button
                  ref={continueRef}
                  type="button"
                  className="btn btn--ink cart__primary"
                  onClick={closeCart}
                >
                  Continuer la découverte
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </footer>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
}
