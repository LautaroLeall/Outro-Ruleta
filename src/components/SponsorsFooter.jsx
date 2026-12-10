import { useScrollReveal } from '../hooks/useScrollReveal';
import recorcholisLogo from '../assets/logos/recorcholis.png';
import panoramaLogo from '../assets/logos/panorama.svg';
import noxLogo from '../assets/logos/nox.svg';
import desordenLogo from '../assets/logos/desorden.png';

const SPONSORS = [
  {
    name: 'Re Corcholis',
    src: recorcholisLogo,
    heightClass: 'h-7',
    url: 'https://www.instagram.com/recorcholis_tuc/',
  },
  {
    name: 'Panorama Group',
    src: panoramaLogo,
    heightClass: 'h-[17px]',
    url: 'https://www.instagram.com/pnrmgroup.ar/',
  },
  {
    name: 'NOX Club',
    src: noxLogo,
    heightClass: 'h-6',
    url: 'https://www.instagram.com/noxclub.yb/',
  },
  {
    name: 'El Desorden',
    src: desordenLogo,
    heightClass: 'h-6',
    url: 'https://www.instagram.com/eldesorden.club/',
  },
];

export function SponsorsFooter({ onOpenLegal }) {
  const { ref, visible } = useScrollReveal({ threshold: 0.08 });

  return (
    <footer
      ref={ref}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} mt-auto pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]`}
    >
      <div className="border-t border-white/10 pt-5">
        <p className="mb-3.5 text-center font-display text-[10px] font-light italic uppercase tracking-[0.22em] text-ink-secondary/75">
          Producen y acompañan
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {SPONSORS.map((sp) => (
            <a
              key={sp.name}
              href={sp.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram de ${sp.name}`}
              className="inline-flex min-h-[36px] items-center opacity-75 transition-opacity duration-150 hover:opacity-100 active:opacity-100"
            >
              <img
                src={sp.src}
                alt={sp.name}
                loading="lazy"
                draggable={false}
                className={`${sp.heightClass} w-auto select-none object-contain`}
              />
            </a>
          ))}
        </div>

        <div className="mt-5 flex flex-col items-center gap-1.5 text-center text-[11px] text-ink-secondary/80">
          <p>Promoción válida para mayores de 18 años · Un giro por persona.</p>
          <button
            type="button"
            onClick={onOpenLegal}
            className="min-h-[36px] px-2 text-gold-light/85 underline decoration-gold-light/35 underline-offset-4 transition-colors hover:text-gold-light"
          >
            Bases y condiciones
          </button>
        </div>
      </div>
    </footer>
  );
}
