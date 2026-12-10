import { Volume2, VolumeX } from 'lucide-react';
import outroLogo from '../assets/logos/outro.svg';

export function Header({ muted, onToggleMute }) {
  return (
    <header className="animate-header-in flex items-center justify-between pt-4 pb-2">
      <img
        src={outroLogo}
        alt="OUTRO New Year's Eve"
        className="h-9 w-auto select-none object-contain"
        draggable={false}
      />

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface/75 text-ink-primary transition-colors hover:border-gold-light/40 hover:text-gold-light active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
      >
        {muted ? <VolumeX className="h-[18px] w-[18px] text-ink-secondary" /> : <Volume2 className="h-[18px] w-[18px]" />}
      </button>
    </header>
  );
}
