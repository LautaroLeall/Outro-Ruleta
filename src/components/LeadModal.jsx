import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  isValidDni,
  isValidEmail,
  isValidFullName,
  isValidWhatsAppAR,
  normalizeDni,
} from '../utils/normalize';
import { SlideDrawer } from './SlideDrawer';

const INITIAL_FORM = {
  name: '',
  dni: '',
  email: '',
  whatsapp: '',
  instagram: '',
  acceptsTerms: false,
  acceptsMarketing: true,
  website_hp: '',
};

export function LeadModal({
  open,
  loading,
  serverError,
  legalOpen = false,
  onClose,
  onSubmit,
  onOpenLegal,
  onUnlockAudio,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const openedAtRef = useRef(0);

  useEffect(() => {
    if (open) {
      openedAtRef.current = Date.now();
    }
  }, [open]);

  const errors = {
    name: !isValidFullName(form.name)
      ? 'Ingresá tu nombre y apellido (sin números).'
      : '',
    dni: !isValidDni(form.dni)
      ? 'Ingresá tu DNI (7 u 8 dígitos, sin puntos).'
      : '',
    email: !isValidEmail(form.email) ? 'Ingresá un mail válido.' : '',
    whatsapp: !isValidWhatsAppAR(form.whatsapp)
      ? 'Ingresá tu WhatsApp con característica (10 dígitos, ej. 381 515 1234).'
      : '',
  };

  const showError = (field) =>
    Boolean((touched[field] || form[field].trim().length > 0) && errors[field]);

  const canSubmit =
    !errors.name &&
    !errors.dni &&
    !errors.email &&
    !errors.whatsapp &&
    form.acceptsTerms &&
    !loading;

  const handleChange = (field) => (e) => {
    const value =
      e.target.type === 'checkbox'
        ? e.target.checked
        : field === 'dni'
          ? normalizeDni(e.target.value)
          : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUnlockAudio?.();
    setTouched({ name: true, dni: true, email: true, whatsapp: true });
    if (!canSubmit) return;

    const elapsed = Date.now() - openedAtRef.current;
    const isSuspiciousBot = elapsed < 900 && form.website_hp.trim().length > 0;

    onSubmit({
      name: form.name,
      dni: form.dni,
      email: form.email,
      whatsapp: form.whatsapp,
      instagram: form.instagram,
      acceptsTerms: form.acceptsTerms,
      acceptsMarketing: form.acceptsMarketing,
      website: isSuspiciousBot ? 'bot' : '',
    });
  };

  const inputClass = (hasErr) =>
    `w-full rounded-xl border bg-[#0D1017] px-3.5 py-3 text-ink-primary placeholder:text-ink-secondary/45 transition-colors focus:outline-none ${hasErr
      ? 'border-rose-400/70 focus:border-rose-400'
      : 'border-white/15 focus:border-gold-light/70'
    }`;

  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      closeDisabled={loading}
      disableEscape={legalOpen}
      title={
        <>
          COMPLETÁ TUS DATOS{' '}
          <span className="text-gold-light">PARA SOLTARLA</span>
        </>
      }
      subtitle="Un giro por persona. Si ganás, el premio queda a tu nombre."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Autofill-safe honeypot */}
        <input
          type="text"
          name="website_hp"
          value={form.website_hp}
          onChange={handleChange('website_hp')}
          autoComplete="new-password"
          data-lpignore="true"
          data-1p-ignore="true"
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only pointer-events-none opacity-0"
        />

        <div className="drawer-stagger" style={{ '--stagger-i': 0 }}>
          <label
            htmlFor="lead-name"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            Nombre y apellido (como en tu DNI) *
          </label>
          <input
            id="lead-name"
            type="text"
            autoComplete="name"
            placeholder="Ej. Sofía Martínez"
            value={form.name}
            onChange={handleChange('name')}
            onBlur={handleBlur('name')}
            aria-invalid={showError('name')}
            className={inputClass(showError('name'))}
          />
          {showError('name') && (
            <p className="mt-1 text-[12px] text-rose-400">{errors.name}</p>
          )}
        </div>

        <div className="drawer-stagger" style={{ '--stagger-i': 1 }}>
          <label
            htmlFor="lead-dni"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            DNI (sin puntos) *
          </label>
          <input
            id="lead-dni"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            placeholder="Ej. 40123456"
            value={form.dni}
            onChange={handleChange('dni')}
            onBlur={handleBlur('dni')}
            aria-invalid={showError('dni')}
            className={`tabular-nums ${inputClass(showError('dni'))}`}
          />
          {showError('dni') && (
            <p className="mt-1 text-[12px] text-rose-400">{errors.dni}</p>
          )}
        </div>

        <div className="drawer-stagger" style={{ '--stagger-i': 2 }}>
          <label
            htmlFor="lead-email"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            Mail *
          </label>
          <input
            id="lead-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="sofia@gmail.com"
            value={form.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            aria-invalid={showError('email')}
            className={inputClass(showError('email'))}
          />
          {showError('email') && (
            <p className="mt-1 text-[12px] text-rose-400">{errors.email}</p>
          )}
        </div>

        <div className="drawer-stagger" style={{ '--stagger-i': 3 }}>
          <label
            htmlFor="lead-whatsapp"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            WhatsApp (con característica) *
          </label>
          <input
            id="lead-whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="381 515 1234"
            value={form.whatsapp}
            onChange={handleChange('whatsapp')}
            onBlur={handleBlur('whatsapp')}
            aria-invalid={showError('whatsapp')}
            className={inputClass(showError('whatsapp'))}
          />
          {showError('whatsapp') && (
            <p className="mt-1 text-[12px] text-rose-400">{errors.whatsapp}</p>
          )}
        </div>

        <div className="drawer-stagger" style={{ '--stagger-i': 4 }}>
          <label
            htmlFor="lead-ig"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-secondary"
          >
            Instagram (opcional)
          </label>
          <div className="flex items-center rounded-xl border border-white/15 bg-[#0D1017] transition-colors focus-within:border-gold-light/70">
            <span className="select-none pl-3.5 text-ink-secondary">@</span>
            <input
              id="lead-ig"
              type="text"
              autoComplete="off"
              placeholder="tuusuario"
              value={form.instagram}
              onChange={handleChange('instagram')}
              className="w-full bg-transparent px-2 py-3 text-ink-primary placeholder:text-ink-secondary/45 focus:outline-none"
            />
          </div>
        </div>

        <div className="drawer-stagger space-y-3 pt-1" style={{ '--stagger-i': 5 }}>
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-ink-secondary">
            <input
              type="checkbox"
              checked={form.acceptsTerms}
              onChange={handleChange('acceptsTerms')}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#D4A143]"
            />
            <span>
              Soy mayor de 18 años y acepto las{' '}
              <button
                type="button"
                onClick={onOpenLegal}
                className="text-gold-light underline decoration-gold-light/40 underline-offset-2 hover:text-gold-light/90"
              >
                bases de la promoción
              </button>
              . *
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-ink-secondary">
            <input
              type="checkbox"
              checked={form.acceptsMarketing}
              onChange={handleChange('acceptsMarketing')}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#D4A143]"
            />
            <span>
              Avisame de descuentos y preventas de OUTRO por mail y WhatsApp.
            </span>
          </label>
        </div>

        {serverError && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-3.5 py-2.5 text-[13px] text-rose-200">
            {serverError}
          </div>
        )}

        <div className="drawer-stagger pt-2" style={{ '--stagger-i': 6 }}>
          <button
            type="submit"
            disabled={!canSubmit}
            className="btn-gold btn-gold-sheen flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl font-display text-[14px] font-black uppercase tracking-[0.12em]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                VALIDANDO...
              </>
            ) : (
              'SOLTAR LA RULETA'
            )}
          </button>
        </div>
      </form>
    </SlideDrawer>
  );
}
