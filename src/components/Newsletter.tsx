import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Mail } from 'lucide-react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus('error');
      return;
    }
    setStatus('success');
  };

  return (
    <section id="cercle" className="newsletter section" aria-labelledby="newsletter-title">
      <div className="newsletter__pattern" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="container newsletter__inner" data-reveal data-reveal-y="34">
        <div className="newsletter__ornament" aria-hidden="true">
          <span />
          <svg viewBox="0 0 24 24" width="13" height="13">
            <path d="M12 1.5 22.5 12 12 22.5 1.5 12Z" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M12 6.5 17.5 12 12 17.5 6.5 12Z" fill="currentColor" />
          </svg>
          <span />
        </div>

        <p className="eyebrow eyebrow--gold eyebrow--center">Le Cercle Privé</p>
        <h2 id="newsletter-title" className="display display--light">
          Entrez dans le <em>Cercle</em>
        </h2>
        <p className="newsletter__copy">
          Accès anticipé aux collections, invitations aux défilés et services de conciergerie —
          pour celles et ceux qui aiment la couture avant qu'elle ne se dévoile.
        </p>

        <AnimatePresence mode="wait" initial={false}>
          {status === 'success' ? (
            <motion.div
              key="success"
              className="newsletter__success"
              role="status"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="newsletter__success-icon" aria-hidden="true">
                <Check size={19} strokeWidth={1.6} />
              </span>
              <p>
                <strong>Bienvenue dans le Cercle Privé.</strong>
                <span>Votre invitation vous attend déjà dans votre boîte e-mail.</span>
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              className="newsletter__form"
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Votre adresse e-mail
              </label>
              <Mail size={18} strokeWidth={1.4} className="newsletter__mail-icon" aria-hidden="true" />
              <input
                id="newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Votre adresse e-mail"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status === 'error') setStatus('idle');
                }}
                aria-invalid={status === 'error'}
                aria-describedby="newsletter-note"
              />
              <button type="submit" className="btn btn--gold newsletter__submit">
                Rejoindre le cercle
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <p
          id="newsletter-note"
          className={`newsletter__note ${status === 'error' ? 'is-error' : ''}`}
          aria-live="polite"
        >
          {status === 'error'
            ? 'Merci de saisir une adresse e-mail valide.'
            : 'En vous inscrivant, vous acceptez de recevoir nos invitations. Désinscription en un clic.'}
        </p>
      </div>
    </section>
  );
}
