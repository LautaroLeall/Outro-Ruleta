import { Clock, ExternalLink } from 'lucide-react';
import { ENV } from '../config/env';

export function PausedView({ message, onOpenRecover }) {
  return (
    <section className="animate-fade-up my-auto py-8">
      <div className="rounded-2xl border border-gold-light/25 bg-surface/90 px-6 py-8 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold-light/35 bg-gold-base/10 text-gold-light">
          <Clock className="h-5 w-5" />
        </div>

        <p className="mt-4 font-display text-[11px] font-light italic uppercase tracking-[0.2em] text-gold-light/90">
          OUTRO · 31.12 · LA CAÑADA
        </p>
        <h2 className="mt-2 font-display text-[24px] font-black uppercase leading-tight text-ink-primary">
          LA RULETA CERRÓ POR ESTA TANDA
        </h2>
        <p className="mt-2.5 text-[14px] leading-relaxed text-ink-secondary">
          {message ||
            'Se agotaron los premios de esta edición, pero todavía podés asegurar tu lugar para el 31.12.'}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={ENV.ticketsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl font-display text-[13px] font-black uppercase tracking-[0.12em]"
          >
            CONOCÉ LA FIESTA
            <ExternalLink className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onOpenRecover}
            className="min-h-[44px] text-[13px] font-medium text-ink-secondary underline decoration-white/25 underline-offset-4 hover:text-gold-light"
          >
            Ya giré antes: ver mi premio
          </button>
        </div>
      </div>
    </section>
  );
}
