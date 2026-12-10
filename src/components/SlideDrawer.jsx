import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

let openDrawerCount = 0;

export function SlideDrawer({
  open,
  onClose,
  title,
  subtitle,
  zIndexClass = 'z-50',
  closeDisabled = false,
  disableEscape = false,
  children,
}) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = setTimeout(() => setRendered(false), 320);
    return () => clearTimeout(timer);
  }, [open]);

  // Strict scroll lock on body & html with reference counting for stacked drawers
  useEffect(() => {
    if (!open) return;
    openDrawerCount += 1;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      openDrawerCount = Math.max(0, openDrawerCount - 1);
      if (openDrawerCount === 0) {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      }
    };
  }, [open]);

  // Close strictly via Escape key (or X button), never via backdrop click
  useEffect(() => {
    if (!open || closeDisabled || disableEscape) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeDisabled, disableEscape, onClose]);

  if (!rendered) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex justify-end`}
      role="dialog"
      aria-modal="true"
    >
      {/* Strict non-dismissable backdrop blocking all background touches/clicks */}
      <div
        aria-hidden="true"
        onClick={(e) => e.stopPropagation()}
        className={`pointer-events-auto fixed inset-0 bg-black/75 backdrop-blur-sm touch-none transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'
          }`}
      />

      {/* Right editorial drawer */}
      <aside
        className={`relative z-10 flex h-[100dvh] w-full max-w-[420px] flex-col border-l border-gold-light/25 bg-surface shadow-[-24px_0_60px_rgba(0,0,0,0.72)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${visible ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-[20px] font-black uppercase leading-[1.06] tracking-[-0.01em] text-ink-primary">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1.5 text-[13px] leading-snug text-ink-secondary">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Cerrar panel"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ink-secondary transition-all duration-150 hover:border-gold-light/45 hover:text-gold-light active:scale-95 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </aside>
    </div>
  );
}
