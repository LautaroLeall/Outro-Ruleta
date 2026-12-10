import { useRef, useState } from 'react';
import { Loader2, Share2, X } from 'lucide-react';
import { ENV } from '../config/env';
import { exportNodeAsImage } from '../utils/exportImage';
import { SlideDrawer } from './SlideDrawer';
import outroLogo from '../assets/logos/outro.svg';
import recorcholisLogo from '../assets/logos/recorcholis.png';
import panoramaLogo from '../assets/logos/panorama.svg';
import noxLogo from '../assets/logos/nox.svg';
import desordenLogo from '../assets/logos/desorden.png';

const STORY_SPONSORS = [
  { name: 'Re Corcholis', src: recorcholisLogo, h: 'h-4' },
  { name: 'Panorama Group', src: panoramaLogo, h: 'h-2.5' },
  { name: 'Nox Club', src: noxLogo, h: 'h-3.5' },
  { name: 'El Desorden', src: desordenLogo, h: 'h-3.5' },
];

export function StoryModeModal({ open, ticket, onClose }) {
  const storyRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  const [fallbackImg, setFallbackImg] = useState(null);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await exportNodeAsImage(
        storyRef.current,
        `OUTRO-historia-${ticket?.code || '3112'}.png`,
        `Gané en la Ruleta OUTRO 31.12 · ${ticket?.prizeTitle || ''}`,
        { preferShare: true }
      );
      if (res.mode === 'fallback') setFallbackImg(res.dataUrl);
    } catch {
      // ignore
    } finally {
      setExporting(false);
    }
  };

  return (
    <SlideDrawer
      open={open && Boolean(ticket)}
      onClose={onClose}
      zIndexClass="z-[55]"
      disableEscape={Boolean(fallbackImg)}
      title={
        <>
          MODO <span className="text-gold-light">HISTORIA</span>
        </>
      }
      subtitle="Placa 9:16 editorial con márgenes seguros para Instagram Stories."
    >
      {ticket && (
        <div className="flex flex-col items-center">
          {/* 9:16 Continuous Editorial Flyer (no nested cards, no double borders, no pills) */}
          <div
            ref={storyRef}
            className="drawer-stagger relative flex aspect-[9/16] w-full max-w-[300px] flex-col items-center justify-between overflow-hidden rounded-2xl px-7 pt-[16%] pb-[14%] text-center shadow-2xl"
            style={{
              '--stagger-i': 0,
              background:
                'radial-gradient(ellipse 100% 44% at 50% 0%, rgba(18,38,76,0.78) 0%, transparent 66%), radial-gradient(ellipse 85% 38% at 50% 52%, rgba(212,161,67,0.13) 0%, transparent 70%), radial-gradient(ellipse 95% 42% at 50% 100%, rgba(158,110,31,0.22) 0%, transparent 64%), #050608',
            }}
          >
            {/* Top Brand Block */}
            <div className="flex flex-col items-center">
              <img
                src={outroLogo}
                alt="OUTRO New Year's Eve"
                className="h-10 w-auto object-contain"
                draggable={false}
              />
              <p className="mt-2.5 font-display text-[8.5px] font-light italic uppercase tracking-[0.26em] text-gold-light/85">
                31.12 · LA CAÑADA · YERBA BUENA
              </p>
              <div className="mt-5 h-px w-12 bg-gold-light/35" />
            </div>

            {/* Center Prize Typography directly over the dark canvas */}
            <div className="w-full py-2">
              <p className="font-display text-[9px] font-light italic uppercase tracking-[0.26em] text-ink-secondary">
                GIRÉ EL RELOJ DE LAS 12 Y GANÉ
              </p>

              <p className="mt-3 font-display text-[32px] font-black uppercase leading-[0.94] tracking-[-0.025em] text-[#F3D899]">
                {ticket.prizeTitle}
              </p>

              <div className="mx-auto my-5 h-px w-16 bg-white/15" />

              <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink-primary">
                {ticket.name}
              </p>

              {ticket.code && (
                <p className="tabular-nums mt-2 font-mono text-[13px] font-semibold tracking-[0.2em] text-gold-light/85">
                  {ticket.code}
                </p>
              )}
            </div>

            {/* Footer CTA & Sponsors */}
            <div className="w-full space-y-3.5">
              <div className="mx-auto h-px w-full bg-white/10" />
              <p className="font-display text-[9.5px] font-light italic uppercase tracking-[0.18em] text-ink-primary/90">
                Girá vos también en{' '}
                <span className="font-bold not-italic text-gold-light">
                  @{ENV.instagramHandle}
                </span>
              </p>

              <div className="flex items-center justify-center gap-4 opacity-75">
                {STORY_SPONSORS.map((sp) => (
                  <img
                    key={sp.name}
                    src={sp.src}
                    alt={sp.name}
                    className={`${sp.h} w-auto object-contain`}
                    draggable={false}
                  />
                ))}
              </div>
            </div>
          </div>

          <div
            className="drawer-stagger mt-5 w-full max-w-[300px] space-y-2.5 text-center"
            style={{ '--stagger-i': 1 }}
          >
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="btn-gold btn-gold-sheen flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl font-display text-[12px] font-black uppercase tracking-[0.12em]"
            >
              {exporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  PREPARANDO HISTORIA...
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  COMPARTIR / GUARDAR HISTORIA
                </>
              )}
            </button>
            <p className="text-[11px] text-ink-secondary">
              También podés sacar captura y arrobar a @{ENV.instagramHandle}.
            </p>
          </div>

          {fallbackImg && (
            <div className="mt-4 w-full max-w-[300px] rounded-2xl border border-gold-light/30 bg-[#0D1017] p-3 text-center">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-left text-[11px] text-gold-light">
                  Mantené apretada la imagen para guardarla y subirla a tu historia.
                </p>
                <button
                  type="button"
                  onClick={() => setFallbackImg(null)}
                  aria-label="Ocultar vista previa"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <img
                src={fallbackImg}
                alt="Historia OUTRO 9:16"
                className="mx-auto w-full rounded-xl"
              />
            </div>
          )}
        </div>
      )}
    </SlideDrawer>
  );
}
