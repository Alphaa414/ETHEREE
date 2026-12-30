import { lazy, Suspense, useRef, useState, type CSSProperties } from 'react';
import { Check, RotateCcw, RotateCw, Scissors, ShoppingBag, Sparkles } from 'lucide-react';
import {
  ATELIER_SIZES,
  COUTURE_COLORS,
  DEFAULT_ATELIER_CONFIG,
  FABRICS,
  SILHOUETTES,
  TRAIN_PRICE,
  atelierPrice,
  buildBespokeCartItem,
  getColor,
  getFabric,
  getSilhouette,
  type AtelierConfig,
  type SilhouetteId,
} from '../data/atelier';
import { formatEuro } from '../data/products';
import { useReducedMotion, useSceneMount } from '../hooks/useEnvironment';
import { useStore } from '../store/useStore';
import { createDragState, dragHandlers, type DragState } from '../three/shared';
import SceneBoundary from './SceneBoundary';

const AtelierScene = lazy(() => import('../three/AtelierScene'));

const SILHOUETTE_ICONS: Record<SilhouetteId, string> = {
  colonne:
    'M16 2 C14.3 2 13 3.5 13 5.3 C13 6.5 13.5 7.5 14.2 8.2 C12.4 9.7 11.8 12.2 12.1 15 C12.5 20 12.2 26.5 11.5 33 H20.5 C19.8 26.5 19.5 20 19.9 15 C20.2 12.2 19.6 9.7 17.8 8.2 C18.5 7.5 19 6.5 19 5.3 C19 3.5 17.7 2 16 2 Z',
  bal: 'M16 2 C14.3 2 13 3.5 13 5.3 C13 6.5 13.5 7.5 14.2 8.2 C12.4 9.7 11.8 12 12.3 14.6 C13 18.7 9.5 25 6 33 H26 C22.5 25 19 18.7 19.7 14.6 C20.2 12 19.6 9.7 17.8 8.2 C18.5 7.5 19 6.5 19 5.3 C19 3.5 17.7 2 16 2 Z',
};

export default function Atelier() {
  const [config, setConfig] = useState<AtelierConfig>(DEFAULT_ATELIER_CONFIG);
  const reduced = useReducedMotion();
  const scene = useSceneMount<HTMLDivElement>('560px 0px', '60px 0px');
  const dragRef = useRef<DragState>({ ...createDragState(), rotY: -0.42 });
  const addToCart = useStore((state) => state.addToCart);
  const openCart = useStore((state) => state.openCart);

  const silhouette = getSilhouette(config.silhouette);
  const fabric = getFabric(config.fabric);
  const color = getColor(config.color);
  const price = atelierPrice(config);

  const update = (patch: Partial<AtelierConfig>) =>
    setConfig((previous) => ({ ...previous, ...patch }));

  const handleAdd = () => {
    addToCart(buildBespokeCartItem(config));
    openCart();
  };

  return (
    <section id="atelier" className="atelier section" aria-labelledby="atelier-title">
      <div className="atelier__aura" aria-hidden="true" />
      <div className="container atelier__container">
        <div className="section-head section-head--dark">
          <div className="section-head__lead" data-reveal>
            <p className="eyebrow eyebrow--gold">
              <span className="eyebrow__num">02</span>
              L'Atelier sur mesure
            </p>
            <h2 id="atelier-title" className="display">
              Composez votre <em>pièce unique</em>
            </h2>
          </div>
          <div className="section-head__aside" data-reveal data-delay="0.12">
            <p>
              Silhouette, matière, teinte : dessinez votre robe en temps réel avec notre atelier 3D.
              Chaque création est ensuite confectionnée à la main pour vous, à Paris.
            </p>
          </div>
        </div>

        <div className="atelier__layout">
          <div className="atelier__controls" data-reveal data-delay="0.06">
            <fieldset className="config-group">
              <legend className="config-group__label">
                <span>01</span> Silhouette
              </legend>
              <div className="silhouette-options">
                {SILHOUETTES.map((option) => {
                  const active = config.silhouette === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={`silhouette-option ${active ? 'is-active' : ''}`}
                      onClick={() => update({ silhouette: option.id })}
                      aria-pressed={active}
                    >
                      <span className="silhouette-option__icon" aria-hidden="true">
                        <svg viewBox="0 0 32 36" width="28" height="32">
                          <path
                            d={SILHOUETTE_ICONS[option.id]}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.1"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      <span className="silhouette-option__text">
                        <strong>{option.name}</strong>
                        <small>{option.tagline}</small>
                      </span>
                      <span className="silhouette-option__check" aria-hidden="true">
                        {active && <Check size={12} strokeWidth={2} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="config-group">
              <legend className="config-group__label">
                <span>02</span> Matière
                <em>{fabric.name}</em>
              </legend>
              <div className="fabric-options">
                {FABRICS.map((option) => {
                  const active = config.fabric === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={`fabric-option ${active ? 'is-active' : ''}`}
                      onClick={() => update({ fabric: option.id })}
                      aria-pressed={active}
                    >
                      <span
                        className="fabric-dot"
                        data-fabric={option.id}
                        style={{ '--swatch': color.hex } as CSSProperties}
                        aria-hidden="true"
                      />
                      <span className="fabric-option__text">
                        <strong>{option.name}</strong>
                        <small>{option.note}</small>
                      </span>
                      <span className="fabric-option__price">
                        {option.price > 0 ? `+ ${formatEuro(option.price)}` : 'Inclus'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="config-group">
              <legend className="config-group__label">
                <span>03</span> Teinte
                <em>{color.name}</em>
              </legend>
              <div className="swatch-row" role="group" aria-label="Choisir une teinte">
                {COUTURE_COLORS.map((option) => {
                  const active = config.color === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={`swatch ${active ? 'is-active' : ''}`}
                      style={{ '--swatch': option.hex } as CSSProperties}
                      onClick={() => update({ color: option.id })}
                      aria-pressed={active}
                      aria-label={`Teinte ${option.name}`}
                      title={option.name}
                    >
                      <span className="swatch__fill" aria-hidden="true" />
                      <span className="swatch__ring" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="config-row">
              <fieldset className="config-group config-group--size">
                <legend className="config-group__label">
                  <span>04</span> Taille
                </legend>
                <div className="size-options" role="group" aria-label="Choisir une taille">
                  {ATELIER_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`size-chip ${config.size === size ? 'is-active' : ''}`}
                      onClick={() => update({ size })}
                      aria-pressed={config.size === size}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="config-group config-group--train">
                <span className="config-group__label">
                  <span>05</span> Traîne
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.train}
                  className={`toggle ${config.train ? 'is-on' : ''}`}
                  onClick={() => update({ train: !config.train })}
                >
                  <span className="toggle__track" aria-hidden="true">
                    <span className="toggle__thumb" />
                  </span>
                  <span className="toggle__text">
                    <strong>{config.train ? 'Avec traîne' : 'Sans traîne'}</strong>
                    <small>+ {formatEuro(TRAIN_PRICE)}</small>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="atelier__stage-wrap" data-reveal data-delay="0.12" data-reveal-y="28">
            <div
              className="atelier__stage"
              ref={scene.ref}
              data-cursor="Tourner"
              {...dragHandlers(dragRef.current, 0.0062)}
            >
              <div className="atelier__stage-glow" aria-hidden="true" />
              <div className="atelier__stage-rings" aria-hidden="true">
                <span />
                <span />
              </div>

              {scene.mount ? (
                <div className="atelier__canvas-holder">
                  <SceneBoundary
                    fallback={
                      <div className="atelier__scene-fallback">
                        <Sparkles size={26} strokeWidth={1} aria-hidden="true" />
                        <p>L'atelier 3D nécessite WebGL.</p>
                        <span>Votre création reste disponible ci-contre.</span>
                      </div>
                    }
                  >
                    <Suspense
                      fallback={
                        <div className="atelier__loading" role="status">
                          <span className="atelier__spinner" aria-hidden="true" />
                          <span>Ouverture de l'atelier…</span>
                        </div>
                      }
                    >
                      <AtelierScene
                        config={config}
                        dragRef={dragRef}
                        paused={!scene.visible}
                        reduced={reduced}
                      />
                    </Suspense>
                  </SceneBoundary>
                </div>
              ) : (
                <div className="atelier__loading" aria-hidden="true">
                  <span className="atelier__spinner" />
                </div>
              )}

              <div className="atelier__stage-top" aria-hidden="true">
                <span>Atelier N° 07</span>
                <span>{silhouette.name} — {color.name}</span>
              </div>
              <div className="atelier__stage-hint" aria-hidden="true">
                <RotateCw size={13} strokeWidth={1.5} />
                Glisser pour tourner
              </div>
              <div className="atelier__stage-side" aria-hidden="true">
                ÉTHÉRÉE · PIÈCE UNIQUE · PARIS
              </div>
            </div>
          </div>

          <div className="atelier__summary" data-reveal data-delay="0.16">
            <div className="atelier__price-row">
              <div>
                <span className="config-group__label config-group__label--plain">Votre création</span>
                <p className="atelier__price" aria-live="polite">
                  {formatEuro(price)}
                </p>
              </div>
              <p className="atelier__price-detail">
                Robe sur mesure · {silhouette.name} · {fabric.name}
                <br />
                Teinte {color.name} · Taille {config.size}
                {config.train ? ' · Avec traîne' : ' · Sans traîne'}
              </p>
            </div>

            <div className="atelier__summary-actions">
              <button type="button" className="btn btn--gold atelier__add" onClick={handleAdd}>
                <ShoppingBag size={16} strokeWidth={1.5} aria-hidden="true" />
                Ajouter au sac — {formatEuro(price)}
              </button>
              <button
                type="button"
                className="atelier__reset"
                onClick={() => setConfig(DEFAULT_ATELIER_CONFIG)}
                aria-label="Réinitialiser la création"
                title="Réinitialiser"
              >
                <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <ul className="atelier__perks">
              <li>
                <Scissors size={14} strokeWidth={1.4} aria-hidden="true" />
                Confectionnée à la main sous 3 semaines
              </li>
              <li>
                <Sparkles size={14} strokeWidth={1.4} aria-hidden="true" />
                Retouches offertes à vie
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
