import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Loader2,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { ENV } from '../config/env';
import { useCountdown } from '../hooks/useCountdown';
import { exportNodeAsImage } from '../utils/exportImage';
import outroLogo from '../assets/logos/outro.svg';
import recorcholisLogo from '../assets/logos/recorcholis.png';
import panoramaLogo from '../assets/logos/panorama.svg';
import noxLogo from '../assets/logos/nox.svg';
import desordenLogo from '../assets/logos/desorden.png';

const EXPORT_SPONSORS = [
  { name: 'Re Corcholis', src: recorcholisLogo, h: 'h-6' },
  { name: 'Panorama Group', src: panoramaLogo, h: 'h-3.5' },
  { name: 'Nox Club', src: noxLogo, h: 'h-5' },
  { name: 'El Desorden', src: desordenLogo, h: 'h-5' },
];

export function TicketCard({ ticket, alreadyPlayed, onOpenStory }) {
  const exportPosterRef = useRef(null);
  const countdown = useCountdown(ENV.eventExpiry);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fallbackImg, setFallbackImg] = useState(null);

  const handleCopy = async () => {
    if (!ticket.code) return;
    try {
      await navigator.clipboard.writeText(ticket.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = ticket.code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveTicket = async () => {
    setSaving(true);
    try {
      const result = await exportNodeAsImage(
        exportPosterRef.current,
        `OUTRO-ticket-${ticket.code || 'premio'}.png`,
        `Mi premio OUTRO 31.12 · ${ticket.prizeTitle}`,
        { preferShare: false }
      );
      if (result.mode === 'fallback') {
        setFallbackImg(result.dataUrl);
      }
    } catch {
      // ignore export error
    } finally {
      setSaving(false);
    }
  };

  const prodText = encodeURIComponent(
    `Hola! Giré la Ruleta OUTRO 31.12 y gané: ${ticket.prizeTitle}.\nNombre: ${ticket.name}\nCódigo: ${ticket.code}`
  );
  const whatsappProdUrl = `https://wa.me/${ENV.whatsappProduccion}?text=${prodText}`;

  const groupText = encodeURIComponent(
    `Girá la Ruleta de OUTRO (31.12 en La Cañada) que regalan entradas free, VIP y descuentos 🕛✨ ${ENV.siteUrl}`
  );
  const whatsappGroupUrl = `https://wa.me/?text=${groupText}`;

  const countdownText = countdown.expired
    ? 'FINALIZADO'
    : `${countdown.days} ${countdown.days === 1 ? 'día' : 'días'} ${countdown.hours}:${countdown.minutes}:${countdown.seconds}`;

  return (
    <section className="ticket-reveal mt-3 space-y-4">
      {alreadyPlayed && (
        <div className="rounded-xl border border-gold-light/30 bg-gold-base/10 px-4 py-2.5 text-center text-[13px] font-medium text-gold-light">
          Ya habías girado: este es tu premio.
        </div>
      )}

      {/* Interactive gold ticket card on screen */}
      <div
        className="ticket-border-shimmer relative overflow-hidden rounded-2xl p-[1.5px] shadow-[0_20px_50px_-20px_rgba(212,161,67,0.52)]"
        style={{
          background:
            'linear-gradient(145deg, #F8E5B5 0%, #D4A143 52%, #9E6E1F 100%)',
        }}
      >
        <div
          className="relative rounded-[15px] px-4 py-5 text-void sm:px-5"
          style={{
            background:
              'linear-gradient(165deg, #F7E2AF 0%, #DFB259 52%, #BC8A2E 100%)',
          }}
        >
          <span
            aria-hidden="true"
            className="absolute -left-3 top-[54%] h-6 w-6 -translate-y-1/2 rounded-full bg-night"
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 top-[54%] h-6 w-6 -translate-y-1/2 rounded-full bg-night"
          />

          <div className="flex items-center justify-between gap-2 border-b border-void/15 pb-3 text-[9.5px] font-bold uppercase tracking-[0.14em] text-void/80 sm:text-[10px]">
            <span className="whitespace-nowrap font-display font-black tracking-[0.16em]">
              OUTRO · NYE
            </span>
            <span className="whitespace-nowrap">31.12 · LA CAÑADA</span>
          </div>

          <div className="py-5 text-center">
            <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-void/70">
              GANASTE TU BENEFICIO
            </p>
            <h2 className="mt-1.5 font-display text-[26px] font-black uppercase leading-[0.98] tracking-[-0.02em] text-void sm:text-[28px]">
              {ticket.prizeTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-[280px] text-[13px] font-medium leading-snug text-void/80">
              {ticket.prizeDescription}
            </p>
          </div>

          <div className="my-1 border-t border-dashed border-void/35" />

          <div className="mt-4 space-y-3.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-void/65">
                A NOMBRE DE
              </p>
              <p className="mt-0.5 font-display text-[15px] font-extrabold uppercase tracking-[0.02em] text-void sm:text-[16px]">
                {ticket.name}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-void/15 pt-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-void/65">
                  TU CÓDIGO
                </p>
                <p className="tabular-nums mt-0.5 truncate font-mono text-[18px] font-bold tracking-[0.08em] text-void sm:text-[20px]">
                  {ticket.code}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-void px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-gold-light transition-transform active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    ¡COPIADO!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    COPIAR
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-void/15 pt-3 text-[11px]">
              <span className="whitespace-nowrap font-bold uppercase tracking-[0.14em] text-void/70">
                VENCE EN
              </span>
              <span className="tabular-nums whitespace-nowrap font-mono font-bold text-void">
                {countdownText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated clean editorial export poster (no nested boxes, crisp 1px hairlines, single-line header) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 -z-50 h-0 w-0 overflow-hidden"
      >
        <div
          ref={exportPosterRef}
          className="w-[420px] px-8 py-9 text-center"
          style={{
            background:
              'radial-gradient(ellipse 92% 40% at 50% 0%, rgba(212,161,67,0.18) 0%, rgba(15,27,51,0.22) 48%, transparent 74%), radial-gradient(ellipse 80% 34% at 50% 100%, rgba(212,161,67,0.14) 0%, transparent 70%), #050608',
          }}
        >
          {/* Poster Header */}
          <div className="flex flex-col items-center pb-7">
            <img
              src={outroLogo}
              alt="OUTRO New Year's Eve"
              className="h-11 w-auto object-contain"
            />
            <p className="mt-2.5 font-display text-[9.5px] font-light italic uppercase tracking-[0.26em] text-gold-light/85">
              31.12 · LA CAÑADA · YERBA BUENA
            </p>
          </div>

          {/* Clean Gold Ticket (no cards inside cards, single-line header, 1px hairlines) */}
          <div
            className="relative rounded-2xl px-6 py-6 text-left text-void shadow-[0_24px_54px_-18px_rgba(212,161,67,0.4)]"
            style={{
              background:
                'linear-gradient(165deg, #F7E2AF 0%, #DFB259 52%, #BC8A2E 100%)',
            }}
          >
            <span className="absolute -left-3 top-[56%] h-6 w-6 -translate-y-1/2 rounded-full bg-[#050608]" />
            <span className="absolute -right-3 top-[56%] h-6 w-6 -translate-y-1/2 rounded-full bg-[#050608]" />

            <div className="flex items-center justify-between gap-4 border-b border-void/20 pb-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-void/80">
              <span className="whitespace-nowrap font-display font-black">
                TICKET OFICIAL
              </span>
              <span className="whitespace-nowrap">RULETA OUTRO</span>
            </div>

            <div className="py-6 text-center">
              <p className="font-display text-[9.5px] font-semibold uppercase tracking-[0.24em] text-void/70">
                BENEFICIO ASIGNADO
              </p>
              <p className="mt-2 font-display text-[30px] font-black uppercase leading-[0.96] tracking-[-0.02em] text-void">
                {ticket.prizeTitle}
              </p>
              <p className="mx-auto mt-2.5 max-w-[290px] text-[12.5px] font-medium leading-snug text-void/80">
                {ticket.prizeDescription}
              </p>
            </div>

            <div className="border-t border-dashed border-void/35" />

            <div className="mt-5 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-void/65">
                  A NOMBRE DE
                </p>
                <p className="mt-1 font-display text-[15px] font-extrabold uppercase tracking-[0.02em] text-void">
                  {ticket.name}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-void/65">
                  CÓDIGO DE CANJE
                </p>
                <p className="tabular-nums mt-1 font-mono text-[19px] font-bold tracking-[0.1em] text-void">
                  {ticket.code}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-void/20 pt-3.5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-void/75">
                Válido hasta el 31/12 · Personal con DNI
              </p>
            </div>
          </div>

          {/* Poster Footer */}
          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="flex items-center justify-center gap-5 opacity-75">
              {EXPORT_SPONSORS.map((sp) => (
                <img
                  key={sp.name}
                  src={sp.src}
                  alt={sp.name}
                  className={`${sp.h} w-auto object-contain`}
                />
              ))}
            </div>
            <p className="mt-3 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light/75">
              @{ENV.instagramHandle}
            </p>
          </div>
        </div>
      </div>

      <p className="px-1 text-center text-[12px] leading-relaxed text-ink-secondary">
        La producción te escribe por WhatsApp para coordinar tu premio. Si querés
        adelantarte, tocá el botón: le llega tu código. Es personal: vale solo para vos y te
        pueden pedir el DNI.
      </p>

      {/* Primary & viral actions */}
      <div className="space-y-2.5">
        <a
          href={whatsappProdUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold btn-gold-sheen flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl font-display text-[13px] font-black uppercase tracking-[0.12em]"
        >
          <MessageCircle className="h-4 w-4" />
          ESCRIBILE A LA PRODUCCIÓN
        </a>

        <button
          type="button"
          onClick={handleSaveTicket}
          disabled={saving}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-gold-light/30 bg-surface font-display text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-primary transition-colors hover:border-gold-light/60 active:scale-[0.98]"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-gold-light" />
              GENERANDO TICKET...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 text-gold-light" />
              GUARDAR MI TICKET
            </>
          )}
        </button>

        <a
          href={whatsappGroupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-wa/65 bg-void font-display text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-primary transition-colors hover:border-wa active:scale-[0.98]"
        >
          <Share2 className="h-4 w-4 text-wa" />
          QUE GIRE MI GRUPO · WHATSAPP
        </a>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenStory}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-surface/80 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-gold-light transition-colors hover:border-gold-light/45 active:scale-[0.98]"
          >
            <Instagram className="h-4 w-4" />
            MODO HISTORIA
          </button>

          <a
            href={ENV.ticketsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-surface/80 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-primary transition-colors hover:border-white/35 active:scale-[0.98]"
          >
            CONOCÉ LA FIESTA
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* IG WebView / mobile long-press fallback image modal */}
      {fallbackImg && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFallbackImg(null);
          }}
        >
          <div className="relative w-full max-w-[380px] rounded-2xl border border-white/15 bg-surface p-4 text-center">
            <button
              type="button"
              onClick={() => setFallbackImg(null)}
              aria-label="Cerrar vista previa"
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-ink-primary"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="pr-8 text-[13px] font-medium text-gold-light">
              Mantené apretada la imagen para guardarla o sacá captura.
            </p>
            <img
              src={fallbackImg}
              alt="Tu ticket OUTRO"
              className="mx-auto mt-3 max-h-[72dvh] w-auto rounded-xl border border-white/10"
            />
          </div>
        </div>
      )}
    </section>
  );
}
