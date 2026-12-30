import { useDeferredValue, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { PRODUCTS, formatEuro, type Product } from '../data/products';
import { useDialog } from '../hooks/useDialog';
import { useStore } from '../store/useStore';

const SUGGESTIONS = ['Robe', 'Manteau', 'Cachemire', 'Soie', 'Tailleur'];

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function matches(product: Product, needle: string) {
  const haystack = normalize(
    [
      product.name,
      product.category,
      product.material,
      product.colorName,
      product.description,
      product.badge ?? '',
    ].join(' '),
  );
  return needle
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export default function SearchOverlay() {
  const searchOpen = useStore((state) => state.searchOpen);
  const closeSearch = useStore((state) => state.closeSearch);
  const openQuickView = useStore((state) => state.openQuickView);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const ref = useDialog<HTMLDivElement>(searchOpen, closeSearch);

  const needle = normalize(deferredQuery.trim());
  const results = useMemo(
    () => (needle ? PRODUCTS.filter((product) => matches(product, needle)) : PRODUCTS),
    [needle],
  );
  const hasQuery = query.trim().length > 0;

  const submitFirst = () => {
    if (results[0]) openQuickView(results[0].id);
  };

  return createPortal(
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          ref={ref}
          className="search"
          role="dialog"
          aria-modal="true"
          aria-label="Recherche de pièces"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="search__glow" aria-hidden="true" />
          <div className="search__inner container">
            <header className="search__head">
              <span className="search__brand">ÉTHÉRÉE — Recherche</span>
              <button
                type="button"
                className="icon-btn icon-btn--light"
                onClick={closeSearch}
                aria-label="Fermer la recherche"
              >
                <X size={20} strokeWidth={1.4} />
              </button>
            </header>

            <motion.div
              className="search__field"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
            >
              <Search size={26} strokeWidth={1.2} aria-hidden="true" />
              <label htmlFor="site-search" className="sr-only">
                Rechercher une pièce, une matière
              </label>
              <input
                id="site-search"
                data-autofocus
                type="search"
                placeholder="Rechercher une pièce, une matière…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    submitFirst();
                  }
                }}
                autoComplete="off"
                spellCheck={false}
              />
              {query.length > 0 && (
                <button
                  type="button"
                  className="search__clear"
                  onClick={() => setQuery('')}
                  aria-label="Effacer la recherche"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              )}
            </motion.div>

            <motion.div
              className="search__chips"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.16 }}
            >
              <span>Suggestions</span>
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className={normalize(query.trim()) === normalize(suggestion) ? 'is-active' : ''}
                >
                  {suggestion}
                </button>
              ))}
            </motion.div>

            <div className="search__results" aria-live="polite">
              <p className="search__count">
                {hasQuery
                  ? `${results.length} ${results.length > 1 ? 'pièces trouvées' : results.length === 1 ? 'pièce trouvée' : 'résultat'}`
                  : 'Les pièces de la collection'}
              </p>

              {results.length > 0 ? (
                <div className="search__grid">
                  {results.map((product, index) => (
                    <motion.button
                      key={product.id}
                      type="button"
                      className="search-result"
                      onClick={() => openQuickView(product.id)}
                      data-cursor="Voir"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.45,
                        ease: [0.16, 1, 0.3, 1],
                        delay: 0.08 + Math.min(index, 5) * 0.035,
                      }}
                    >
                      <span className="search-result__thumb">
                        <img src={product.image} alt="" loading="lazy" />
                      </span>
                      <span className="search-result__text">
                        <span className="search-result__meta">
                          {product.category} · {product.ref}
                        </span>
                        <strong>{product.name}</strong>
                        <span className="search-result__material">{product.material}</span>
                      </span>
                      <span className="search-result__side">
                        <span className="search-result__price">{formatEuro(product.price)}</span>
                        <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden="true" />
                      </span>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="search__empty">
                  <p>Aucune pièce ne correspond à « {deferredQuery.trim()} ».</p>
                  <span>Essayez « robe », « cachemire » ou « laine ».</span>
                </div>
              )}
            </div>

            <footer className="search__foot">
              <span>Entrée pour ouvrir · Échap pour fermer</span>
              <span>Collection N° 07 — Nocturne</span>
            </footer>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
