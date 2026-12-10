import outroLogo from '../assets/logos/outro.svg';

export function Header({ muted, onToggleMute, onBack }) {
  return (
    <header className="animate-header-in flex items-center justify-between gap-3 border-b border-white/10 pt-[max(1rem,env(safe-area-inset-top))] pb-3.5">
      <div className="flex items-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="editorial-link text-[13px] font-medium text-ink-secondary hover:text-gold-light"
          >
            ← Volver al evento
          </button>
        )}
        <img
          src={outroLogo}
          alt="OUTRO New Year's Eve"
          className="h-7 w-auto select-none object-contain sm:h-8"
          draggable={false}
        />
      </div>

      <button
        type="button"
        onClick={onToggleMute}
        aria-pressed={!muted}
        aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
        className={`min-h-[40px] px-2 text-[18px] transition-colors active:scale-[0.985] ${muted ? 'text-ink-secondary/50 hover:text-ink-primary' : 'text-gold-light'
          }`}
      >
        ♪
      </button>
    </header>
  );
}
