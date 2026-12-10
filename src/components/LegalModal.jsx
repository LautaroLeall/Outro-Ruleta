import { SlideDrawer } from './SlideDrawer';

export function LegalModal({ open, onClose }) {
  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      zIndexClass="z-[60]"
      title={
        <>
          BASES Y <span className="text-gold-light">CONDICIONES</span>
        </>
      }
      subtitle="OUTRO · New Year's Eve · 31.12 · La Cañada"
    >
      <div className="space-y-4 text-[13px] leading-relaxed text-ink-secondary">
        <p className="drawer-stagger" style={{ '--stagger-i': 0 }}>
          <strong className="text-ink-primary">1. Vigencia y alcance:</strong> Promoción
          válida para personas mayores de 18 años en Tucumán hasta el 31/12/2026 o hasta
          agotar el stock de premios disponible para OUTRO · New Year&apos;s Eve (La Cañada,
          Yerba Buena).
        </p>
        <p className="drawer-stagger" style={{ '--stagger-i': 1 }}>
          <strong className="text-ink-primary">2. Participación:</strong> Se permite un único
          giro por persona (validado por mail y WhatsApp). Los intentos duplicados mantendrán
          el resultado original asignado.
        </p>
        <p className="drawer-stagger" style={{ '--stagger-i': 2 }}>
          <strong className="text-ink-primary">3. Canje:</strong> Los premios son personales,
          intransferibles, no acumulables con otras promociones y no canjeables por dinero.
          Para coordinar o retirar el beneficio la producción podrá solicitar DNI coincidente
          con el registro.
        </p>
        <p className="drawer-stagger" style={{ '--stagger-i': 3 }}>
          <strong className="text-ink-primary">4. Privacidad y plataformas:</strong> Los datos
          ingresados se utilizan únicamente para gestionar el premio y, si aceptás, enviarte
          novedades de OUTRO. Esta acción no está patrocinada, avalada ni administrada por
          Instagram ni Meta.
        </p>

        <div className="drawer-stagger pt-2" style={{ '--stagger-i': 4 }}>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] w-full rounded-xl border border-gold-light/35 bg-white/5 font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-gold-light transition-all duration-150 hover:border-gold-light/70 hover:bg-white/10 active:scale-[0.98]"
          >
            Entendido
          </button>
        </div>
      </div>
    </SlideDrawer>
  );
}
