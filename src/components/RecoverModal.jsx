import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { isValidEmail } from '../utils/normalize';
import { SlideDrawer } from './SlideDrawer';

export function RecoverModal({ open, loading, error, onClose, onRecover }) {
  const [email, setEmail] = useState('');
  const [last4, setLast4] = useState('');
  const [touched, setTouched] = useState({});

  const cleanLast4 = last4.replace(/\D/g, '').slice(0, 4);
  const emailErr = !isValidEmail(email) ? 'Ingresá un mail válido.' : '';
  const last4Err =
    cleanLast4.length !== 4 ? 'Ingresá exactamente los últimos 4 dígitos.' : '';

  const showEmailErr = Boolean((touched.email || email.trim().length > 0) && emailErr);
  const showLast4Err = Boolean((touched.last4 || cleanLast4.length > 0) && last4Err);
  const canSubmit = !emailErr && !last4Err && !loading;

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ email: true, last4: true });
    if (!canSubmit) return;
    onRecover({ email, whatsappLast4: cleanLast4 });
  };

  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      closeDisabled={loading}
      title={
        <>
          RECUPERÁ <span className="text-gold-light">TU PREMIO</span>
        </>
      }
      subtitle="Ingresá el mail y los últimos 4 dígitos del WhatsApp con los que giraste."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="drawer-stagger" style={{ '--stagger-i': 0 }}>
          <label
            htmlFor="rec-email"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            Mail con el que giraste
          </label>
          <input
            id="rec-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="sofia@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            aria-invalid={showEmailErr}
            className={`w-full rounded-xl border bg-[#0D1017] px-3.5 py-3 text-ink-primary placeholder:text-ink-secondary/45 transition-colors focus:outline-none ${showEmailErr
              ? 'border-rose-400/70 focus:border-rose-400'
              : 'border-white/15 focus:border-gold-light/70'
              }`}
          />
          {showEmailErr && (
            <p className="mt-1 text-[12px] text-rose-400">{emailErr}</p>
          )}
        </div>

        <div className="drawer-stagger" style={{ '--stagger-i': 1 }}>
          <label
            htmlFor="rec-last4"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            Últimos 4 dígitos de tu WhatsApp
          </label>
          <input
            id="rec-last4"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="1234"
            value={cleanLast4}
            onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
            onBlur={() => setTouched((t) => ({ ...t, last4: true }))}
            aria-invalid={showLast4Err}
            className={`tabular-nums w-full rounded-xl border bg-[#0D1017] px-3.5 py-3 tracking-[0.25em] text-ink-primary placeholder:tracking-normal placeholder:text-ink-secondary/45 transition-colors focus:outline-none ${showLast4Err
              ? 'border-rose-400/70 focus:border-rose-400'
              : 'border-white/15 focus:border-gold-light/70'
              }`}
          />
          {showLast4Err && (
            <p className="mt-1 text-[12px] text-rose-400">{last4Err}</p>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-3.5 py-2.5 text-[13px] text-rose-200">
            {error}
          </div>
        )}

        <div className="drawer-stagger pt-1" style={{ '--stagger-i': 2 }}>
          <button
            type="submit"
            disabled={!canSubmit}
            className="btn-gold flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl font-display text-[13px] font-black uppercase tracking-[0.12em]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                BUSCANDO...
              </>
            ) : (
              'VER MI PREMIO'
            )}
          </button>
        </div>
      </form>
    </SlideDrawer>
  );
}
