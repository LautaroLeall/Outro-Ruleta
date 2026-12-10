import { ExternalLink, Instagram, Share2 } from 'lucide-react';
import { ENV } from '../config/env';
import { useCountdown } from '../hooks/useCountdown';

export function NoPrizeView({ ticket, alreadyPlayed }) {
  const countdown = useCountdown(ENV.eventExpiry);

  const groupText = encodeURIComponent(
    `Probá suerte en la Ruleta de OUTRO (31.12 en La Cañada) que regalan entradas free, VIP y descuentos 🕛✨ ${ENV.siteUrl}`
  );
  const whatsappGroupUrl = `https://wa.me/?text=${groupText}`;

  const secProgress = ((60 - Number(countdown.seconds)) / 60) * 100;
  const firstName = ticket?.name ? ticket.name.trim().split(' ')[0] : '';

  const timeUnits = [
    { value: String(countdown.days).padStart(2, '0'), label: 'DÍAS' },
    { value: countdown.hours, label: 'HS' },
    { value: countdown.minutes, label: 'MIN' },
    { value: countdown.seconds, label: 'SEG' },
  ];

  const unifiedBtnBase =
    'flex h-[52px] w-full items-center justify-center gap-2 rounded-xl font-display text-[13px] sm:text-sm font-extrabold uppercase tracking-wider transition-all duration-150 active:scale-[0.98]';

  return (
    <section className="ticket-reveal mt-3 space-y-4">
      {alreadyPlayed && (
        <div className="rounded-xl border border-white/15 bg-surface/90 px-4 py-2.5 text-center text-[13px] text-ink-secondary">
          Ya habías girado: este fue tu resultado.
        </div>
      )}

      {/* Interactive midnight countdown card */}
      <div className="relative overflow-hidden rounded-2xl border border-gold-light/25 bg-gradient-to-b from-sky/65 via-surface to-void px-4 py-6 text-center shadow-[0_22px_50px_-22px_rgba(0,0,0,0.85)] sm:px-6">
        <p className="font-display text-[10px] font-light italic uppercase tracking-[0.22em] text-gold-light/90">
          {firstName ? `${firstName.toUpperCase()} · ` : ''}CUENTA REGRESIVA · 31.12 · 00:00
        </p>

        {/* Live midnight watch digits */}
        <div
          className="mt-4 grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-1 sm:gap-1.5"
          aria-label="Cuenta regresiva hacia el 31 de diciembre a las 00:00"
        >
          {timeUnits.map((unit, idx) => (
            <div key={unit.label} className="contents">
              <div className="rounded-xl border border-gold-light/20 bg-[#080B12]/90 px-1.5 py-3 shadow-inner">
                <span className="tabular-nums block font-display text-[24px] font-black leading-none tracking-[-0.02em] text-gold-light sm:text-[28px]">
                  {unit.value}
                </span>
                <span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-secondary/80">
                  {unit.label}
                </span>
              </div>
              {idx < timeUnits.length - 1 && (
                <span
                  aria-hidden="true"
                  className="font-display text-[18px] font-black text-gold-base/65"
                >
                  :
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Subtle live temporal pulse bar */}
        <div
          aria-hidden="true"
          className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-deep via-gold-light to-gold-base transition-[width] duration-700 ease-linear"
            style={{ width: `${Math.max(4, Math.min(100, secProgress))}%` }}
          />
        </div>

        <h2 className="mt-5 font-display text-[22px] font-black uppercase leading-[1.02] tracking-[-0.01em] text-ink-primary sm:text-[24px]">
          ESTA VEZ EL RELOJ{' '}
          <span className="text-gold-light">PASÓ DE LARGO</span>
        </h2>

        <p className="mx-auto mt-2.5 max-w-[300px] text-[13px] leading-relaxed text-ink-secondary sm:text-[14px]">
          Pero la noche del <strong className="text-ink-primary">31.12 en La Cañada</strong>{' '}
          recién empieza. Asegurá tu entrada y pasale la ruleta a tu grupo.
        </p>
      </div>

      {/* Unified buttons: identical height, font size, weight, tracking & tactile feel */}
      <div className="space-y-2.5">
        <a
          href={ENV.ticketsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${unifiedBtnBase} btn-gold btn-gold-sheen`}
        >
          CONOCÉ LA FIESTA
          <ExternalLink className="h-4 w-4 shrink-0" />
        </a>

        <a
          href={whatsappGroupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${unifiedBtnBase} border border-wa/70 bg-void text-ink-primary hover:border-wa hover:brightness-110`}
        >
          <Share2 className="h-4 w-4 shrink-0 text-wa" />
          QUE GIRE MI GRUPO · WHATSAPP
        </a>

        <a
          href={ENV.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${unifiedBtnBase} border border-gold-light/30 bg-surface/90 text-gold-light hover:border-gold-light/65 hover:brightness-110`}
        >
          <Instagram className="h-4 w-4 shrink-0" />@{ENV.instagramHandle}
        </a>
      </div>
    </section>
  );
}
