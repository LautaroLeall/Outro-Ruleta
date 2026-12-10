import { useEffect, useRef, useState } from 'react';
import { Stage3DHero } from '../components/Stage3DHero';
import { Stage3DViewer } from '../components/Stage3DViewer';
import {
  EVENT_DATA,
  FAQS,
  LINEUP,
  SPONSORS,
  TICKETS,
} from '../config/eventData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import outroLogo from '../assets/logos/outro.svg';
import recorcholisLogo from '../assets/logos/recorcholis.png';
import panoramaLogo from '../assets/logos/panorama.svg';
import noxLogo from '../assets/logos/nox.svg';
import desordenLogo from '../assets/logos/desorden.png';

const SPONSOR_LOGOS = {
  recorcholis: { src: recorcholisLogo, heightClass: 'h-7' },
  panorama: { src: panoramaLogo, heightClass: 'h-[18px]' },
  nox: { src: noxLogo, heightClass: 'h-6' },
  desorden: { src: desordenLogo, heightClass: 'h-6' },
};

function downloadIcsEvent() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OUTRO NYE//Tucuman//ES',
    'BEGIN:VEVENT',
    'DTSTART:20270101T024500Z',
    'DTEND:20270101T090000Z',
    "SUMMARY:OUTRO · New Year's Eve (La Cañada)",
    'DESCRIPTION:Recibí el 2027 en El Anillo de OUTRO. Entradas: https://centralticket.net/OUTRO',
    'LOCATION:La Cañada, Camino de Sirga & San Martín, Yerba Buena, Tucumán',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'OUTRO-NYE-31-12.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function LandingPage({ onNavigate }) {
  const [openFaq, setOpenFaq] = useState(0);
  const [shareFeedback, setShareFeedback] = useState('');
  const [showFloatingBar, setShowFloatingBar] = useState(false);

  const parallaxRefs = useRef([]);

  const ruletaReveal = useScrollReveal({ threshold: 0.1 });
  const lineupReveal = useScrollReveal({ threshold: 0.1 });
  const ticketsReveal = useScrollReveal({ threshold: 0.1 });
  const channelReveal = useScrollReveal({ threshold: 0.1 });
  const infoReveal = useScrollReveal({ threshold: 0.08 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    const updateParallax = () => {
      rafId = null;
      const vh = Math.max(window.innerHeight || 1, 1);
      setShowFloatingBar(window.scrollY > vh * 0.65);

      if (prefersReduced) return;
      parallaxRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > vh + 80) return;
        const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const shift = Math.max(-14, Math.min(14, progress * 16));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleShare = async () => {
    const shareData = {
      title: "OUTRO · New Year's Eve (31.12)",
      text: 'Recibí el Año Nuevo en El Anillo de OUTRO · La Cañada, Yerba Buena.',
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareFeedback('Link copiado');
        setTimeout(() => setShareFeedback(''), 2200);
      }
    } catch {
      // user cancelled
    }
  };

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const setParallaxRef = (idx) => (node) => {
    parallaxRefs.current[idx] = node;
  };

  return (
    <div id="top" className="relative min-h-[100dvh] w-full bg-transparent pb-24">
      <div className="ambient-night-backdrop" aria-hidden="true">
        <div className="ambient-aura-blue" />
        <div className="ambient-aura-gold" />
      </div>
      <div className="film-grain" aria-hidden="true" />

      <main className="relative z-10 w-full bg-transparent">
        {/* HERO 3D INTERACTIVO */}
        <Stage3DHero onNavigate={onNavigate} />

        {/* 1. MARQUESINA INFINITA */}
        <div
          id="contenido"
          className="relative z-20 overflow-hidden border-y border-white/10 bg-[#05070d]/55 py-4 backdrop-blur-sm"
        >
          <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
            {Array.from({ length: 8 }, (_, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-10 text-[12px] font-medium tracking-[0.2em] text-gold-light/85"
              >
                <span>{EVENT_DATA.marqueeText}</span>
                <span className="text-white/25" aria-hidden="true">
                  /
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* 2. RULETA OUTRO */}
        <section
          ref={ruletaReveal.ref}
          className={`scroll-reveal ${ruletaReveal.visible ? 'is-visible' : ''} mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28`}
        >
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div ref={setParallaxRef(0)} className="will-change-transform">
              <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
                Previa oficial · Un giro por persona
              </p>
              <h2 className="mt-3 font-display text-[32px] font-bold leading-[1.03] tracking-tight text-ink-primary sm:text-[50px]">
                Tu Año Nuevo empieza antes en la Ruleta OUTRO
              </h2>
            </div>

            <div className="lg:pb-1">
              <p className="text-[15px] leading-relaxed text-ink-secondary">
                Girá el reloj de las 12 y participá por pulseras VIP, 2x1 en ingresos y
                beneficios directos para tu grupo el 31 de diciembre.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-7">
                <button
                  type="button"
                  onClick={() => onNavigate?.('/ruleta')}
                  className="btn-editorial-gold inline-flex min-h-[48px] items-center justify-center rounded-md px-6 text-[14px] font-semibold tracking-tight"
                >
                  Jugar la ruleta
                </button>
                <span className="text-[13px] text-ink-secondary">
                  Participación gratuita · +18
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. EXPLORADOR 3D DE SECTORES VIP */}
        <Stage3DViewer />

        {/* 4. LINE UP */}
        <section id="lineup" ref={lineupReveal.ref} className="border-t border-white/10">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
            <div
              className={`scroll-reveal ${lineupReveal.visible ? 'is-visible' : ''} flex flex-col justify-between gap-4 sm:flex-row sm:items-end`}
            >
              <div ref={setParallaxRef(1)} className="will-change-transform">
                <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
                  Cabina principal · 31.12.2026
                </p>
                <h2 className="mt-3 font-display text-[32px] font-bold leading-[1.04] tracking-tight text-ink-primary sm:text-[46px]">
                  Line Up oficial
                </h2>
              </div>
              <p className="text-[14px] text-ink-secondary">
                Tres DJ sets al aire libre desde las 23:45 hasta las 06:00.
              </p>
            </div>

            <div className="mt-12 border-t border-white/10">
              {LINEUP.map((dj, idx) => (
                <a
                  key={dj.handle}
                  href={dj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ transitionDelay: `${idx * 90}ms` }}
                  className={`scroll-reveal ${lineupReveal.visible ? 'is-visible' : ''} group flex flex-col justify-between gap-2 border-b border-white/10 py-7 transition-colors duration-200 hover:border-gold-light/40 sm:flex-row sm:items-baseline`}
                >
                  <div className="flex items-baseline gap-5 sm:gap-8">
                    <span className="tabular-nums text-[13px] text-ink-secondary/70">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-[26px] font-bold tracking-tight text-ink-primary transition-all duration-200 group-hover:translate-x-1 group-hover:text-gold-light sm:text-[40px]">
                      {dj.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-6 pl-9 sm:pl-0">
                    <span className="editorial-link text-[14px] font-medium text-ink-secondary group-hover:text-ink-primary">
                      {dj.handle} →
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 5. ENTRADAS */}
        <section id="entradas" ref={ticketsReveal.ref} className="border-t border-white/10">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
            <div
              className={`scroll-reveal ${ticketsReveal.visible ? 'is-visible' : ''} flex flex-col justify-between gap-4 sm:flex-row sm:items-end`}
            >
              <div ref={setParallaxRef(2)} className="will-change-transform">
                <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
                  Venta oficial · CentralTicket
                </p>
                <h2 className="mt-3 font-display text-[32px] font-bold leading-[1.04] tracking-tight text-ink-primary sm:text-[46px]">
                  Entradas
                </h2>
              </div>
              <p className="text-[14px] text-ink-secondary">
                Ingreso exclusivo +18 con DNI físico o Mi Argentina vigente.
              </p>
            </div>

            <div className="mt-12 border-t border-white/10">
              {TICKETS.map((t, idx) => {
                const isFeatured = t.status === 'featured';
                const isSoldOut = t.status === 'soldout';
                return (
                  <div
                    key={t.id}
                    style={{ transitionDelay: `${idx * 90}ms` }}
                    className={`scroll-reveal ${ticketsReveal.visible ? 'is-visible' : ''} flex flex-col justify-between gap-5 border-b border-white/10 py-7 sm:flex-row sm:items-center ${isSoldOut ? 'opacity-45' : ''
                      }`}
                  >
                    <div className="max-w-[420px]">
                      <div className="flex items-baseline gap-3">
                        <h3
                          className={`font-display text-[22px] font-bold tracking-tight text-ink-primary sm:text-[26px] ${isSoldOut ? 'line-through decoration-white/40' : ''
                            }`}
                        >
                          {t.name}
                        </h3>
                        {isFeatured && (
                          <span className="text-[12px] font-medium text-gold-light">
                            Recomendada
                          </span>
                        )}
                        {isSoldOut && (
                          <span className="text-[12px] italic text-ink-secondary">
                            Agotada
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[14px] text-ink-secondary">{t.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:justify-end sm:gap-8">
                      <span className="tabular-nums font-display text-[24px] font-bold tracking-tight text-ink-primary sm:text-[32px]">
                        {t.price}
                      </span>

                      {isSoldOut ? (
                        <span className="min-w-[130px] text-right text-[14px] italic text-ink-secondary">
                          Sin disponibilidad
                        </span>
                      ) : isFeatured ? (
                        <a
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-editorial-gold inline-flex min-h-[46px] min-w-[156px] items-center justify-center rounded-md px-5 text-[14px] font-semibold tracking-tight"
                        >
                          Comprar entradas
                        </a>
                      ) : (
                        <a
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-link min-w-[136px] justify-end text-[14px] font-medium text-gold-light"
                        >
                          Comprar entradas →
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. CANAL OFICIAL DE WHATSAPP */}
        <section
          ref={channelReveal.ref}
          className={`scroll-reveal ${channelReveal.visible ? 'is-visible' : ''} border-t border-white/10`}
        >
          <div className="mx-auto flex w-full max-w-[1160px] flex-col justify-between gap-6 px-5 py-16 sm:flex-row sm:items-end sm:px-8 sm:py-20">
            <div ref={setParallaxRef(3)} className="max-w-[580px] will-change-transform">
              <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
                Canal de WhatsApp
              </p>
              <h2 className="mt-2.5 font-display text-[26px] font-bold leading-[1.1] tracking-tight text-ink-primary sm:text-[34px]">
                Recibí avisos de tandas, accesos y novedades antes que nadie
              </h2>
            </div>

            <a
              href={EVENT_DATA.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link shrink-0 text-[15px] font-medium text-gold-light"
            >
              Unirse al canal oficial →
            </a>
          </div>
        </section>

        {/* 7. CÓMO LLEGAR + FAQ ACORDEÓN ANIMADO */}
        <section
          id="ubicacion"
          ref={infoReveal.ref}
          className={`scroll-reveal ${infoReveal.visible ? 'is-visible' : ''} border-t border-white/10`}
        >
          <div className="mx-auto grid w-full max-w-[1160px] gap-16 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <div>
              <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
                Predio al aire libre · Tucumán
              </p>
              <h2 className="mt-3 font-display text-[30px] font-bold leading-[1.06] tracking-tight text-ink-primary sm:text-[40px]">
                {EVENT_DATA.venue}, Yerba Buena
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">
                {EVENT_DATA.address}. Apertura de puertas el 31 de diciembre a las 23:45,
                hasta las 06:00 del 1 de enero de 2027.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a
                  href={EVENT_DATA.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-editorial-gold inline-flex min-h-[46px] items-center justify-center rounded-md px-5 text-[14px] font-semibold tracking-tight"
                >
                  Cómo llegar
                </a>

                <button
                  type="button"
                  onClick={downloadIcsEvent}
                  className="editorial-link text-[14px] font-medium text-ink-primary hover:text-gold-light"
                >
                  Agendar en calendario
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="editorial-link text-[14px] font-medium text-ink-secondary hover:text-ink-primary"
                >
                  {shareFeedback || 'Compartir'}
                </button>
              </div>
            </div>

            <div>
              <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
                Preguntas frecuentes
              </p>

              <div className="mt-4 border-t border-white/10">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      style={{ transitionDelay: `${idx * 65}ms` }}
                      className={`scroll-reveal ${infoReveal.visible ? 'is-visible' : ''} border-b border-white/10`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-5 py-5 text-left text-[15px] font-medium text-ink-primary transition-colors duration-200 hover:text-gold-light active:scale-[0.995]"
                      >
                        <span>{item.q}</span>
                        <span
                          aria-hidden="true"
                          className={`inline-block shrink-0 text-[22px] font-light leading-none text-gold-light transition-transform duration-300 ease-out ${isOpen ? 'rotate-45' : 'rotate-0'
                            }`}
                        >
                          +
                        </span>
                      </button>

                      <div className="faq-panel" data-open={isOpen}>
                        <div>
                          <p className="pb-5 pr-8 text-[14px] leading-relaxed text-ink-secondary">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SPONSORS CLICKEABLES + FOOTER */}
        <footer className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-6 px-5 py-14 text-center sm:px-8">
            <img
              src={outroLogo}
              alt="OUTRO New Year's Eve"
              className="h-7 w-auto opacity-90"
              draggable={false}
            />

            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
              {SPONSORS.map((sp) => {
                const asset = SPONSOR_LOGOS[sp.id];
                return (
                  <a
                    key={sp.id}
                    href={sp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Instagram de ${sp.name}`}
                    className="inline-flex min-h-[36px] items-center opacity-65 transition-opacity duration-200 hover:opacity-100"
                  >
                    {asset ? (
                      <img
                        src={asset.src}
                        alt={sp.name}
                        loading="lazy"
                        draggable={false}
                        className={`${asset.heightClass} w-auto select-none object-contain`}
                      />
                    ) : (
                      <span className="text-[13px] text-ink-secondary">{sp.name}</span>
                    )}
                  </a>
                );
              })}
            </div>

            <p className="text-[12px] text-ink-secondary/70">
              OUTRO New Year&apos;s Eve · 31.12.2026 · La Cañada, Yerba Buena, Tucumán · +18
            </p>
          </div>
        </footer>
      </main>

      {/* BARRA FLOTANTE INFERIOR */}
      <nav
        aria-label="Accesos rápidos inferiores"
        className={`fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#050608]/90 backdrop-blur-xl transition-all duration-300 ${showFloatingBar
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-full opacity-0'
          }`}
      >
        <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-4 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
          <div className="flex items-center gap-6 text-[13px] font-medium sm:text-[14px]">
            <button
              type="button"
              onClick={() => scrollTo('sectores-vip')}
              className="editorial-link text-ink-secondary hover:text-ink-primary"
            >
              Mesas VIP
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('/ruleta')}
              className="editorial-link text-gold-light"
            >
              Ruleta
            </button>
          </div>

          <a
            href={EVENT_DATA.ticketsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-editorial-gold inline-flex min-h-[40px] items-center justify-center rounded-md px-5 text-[13px] font-semibold tracking-tight sm:text-[14px]"
          >
            Comprar entradas
          </a>
        </div>
      </nav>
    </div>
  );
}
