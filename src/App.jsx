import { useEffect, useState } from 'react';
import {
  loadLocalTicket,
  recoverTicket,
  requestSpin,
  saveLocalTicket,
} from './services/sheetsApi';
import { useSound } from './hooks/useSound';
import { useRoulette } from './hooks/useRoulette';
import { Header } from './components/Header';
import { RouletteWheel } from './components/RouletteWheel';
import { SponsorsFooter } from './components/SponsorsFooter';
import { LeadModal } from './components/LeadModal';
import { TicketCard } from './components/TicketCard';
import { NoPrizeView } from './components/NoPrizeView';
import { RecoverModal } from './components/RecoverModal';
import { StoryModeModal } from './components/StoryModeModal';
import { LegalModal } from './components/LegalModal';
import { PausedView } from './components/PausedView';

export default function App() {
  const sound = useSound();
  const roulette = useRoulette({
    playTick: sound.playTick,
    playWin: sound.playWin,
    playLose: sound.playLose,
  });

  const [initialTicket] = useState(() => loadLocalTicket());
  const [savedTicket, setSavedTicket] = useState(initialTicket);
  const [alreadyPlayed, setAlreadyPlayed] = useState(() => Boolean(initialTicket));
  const [pausedMessage, setPausedMessage] = useState(null);

  const [leadOpen, setLeadOpen] = useState(false);
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState('');

  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoverLoading, setRecoverLoading] = useState(false);
  const [recoverError, setRecoverError] = useState('');

  const [storyOpen, setStoryOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);

  const handleOpenLead = () => {
    const existing = savedTicket || loadLocalTicket();
    if (existing) {
      setAlreadyPlayed(true);
      setSavedTicket(existing);
      return;
    }
    sound.unlock();
    setLeadError('');
    setLeadOpen(true);
  };

  const handleLeadSubmit = async (formData) => {
    setLeadError('');
    setLeadLoading(true);
    try {
      const res = await requestSpin(formData);

      if (res.status === 'PROMO_CLOSED') {
        setLeadOpen(false);
        setPausedMessage(res.message || 'Promoción cerrada por el momento.');
        return;
      }

      if (res.status === 'ALREADY_PLAYED' && res.ticket) {
        saveLocalTicket(res.ticket);
        setLeadOpen(false);
        setAlreadyPlayed(true);
        setSavedTicket(res.ticket);
        return;
      }

      if (res.status === 'OK' && res.ticket) {
        const wonTicket = res.ticket;
        // Persist immediately in localStorage + sessionStorage so reloading mid-spin locks to this result
        saveLocalTicket(wonTicket);
        setLeadOpen(false);
        setAlreadyPlayed(false);
        roulette.spinToPrize(wonTicket.prizeId, wonTicket.isWin, () => {
          setSavedTicket(wonTicket);
        });
        return;
      }

      setLeadError(res.message || 'No pudimos registrar tu giro. Probá de nuevo.');
    } catch (err) {
      setLeadError(
        err?.message || 'Hubo un problema de conexión. Probá de nuevo en unos segundos.'
      );
    } finally {
      setLeadLoading(false);
    }
  };

  const handleRecoverSubmit = async (creds) => {
    setRecoverError('');
    setRecoverLoading(true);
    try {
      const res = await recoverTicket(creds);
      if (res.status === 'OK' && res.ticket) {
        saveLocalTicket(res.ticket);
        setPausedMessage(null);
        setAlreadyPlayed(true);
        setSavedTicket(res.ticket);
        setRecoverOpen(false);
        return;
      }
      setRecoverError(
        res.message || 'No encontramos un giro con esos datos. Revisá mail y últimos 4 dígitos.'
      );
    } catch (err) {
      setRecoverError(err?.message || 'Error de conexión. Intentá nuevamente.');
    } finally {
      setRecoverLoading(false);
    }
  };

  const showResult = Boolean(savedTicket) && !roulette.isSpinning;
  const anyDrawerOpen = leadOpen || recoverOpen || storyOpen || legalOpen;

  // Smoothly return to top when revealing the ticket, NoPrizeView, or PausedView
  useEffect(() => {
    if (showResult || pausedMessage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [showResult, pausedMessage]);

  // Warn before accidentally leaving tab while wheel is actively spinning
  useEffect(() => {
    if (!roulette.isSpinning) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [roulette.isSpinning]);

  return (
    <div className="app-backdrop relative min-h-[100dvh] w-full">
      <div className="film-grain" aria-hidden="true" />

      <main
        inert={anyDrawerOpen || undefined}
        aria-hidden={anyDrawerOpen || undefined}
        className={`relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[440px] flex-col px-4 transition-opacity duration-200 sm:px-5 ${anyDrawerOpen ? 'pointer-events-none select-none' : ''
          }`}
      >
        <Header muted={sound.muted} onToggleMute={sound.toggleMute} />

        {pausedMessage && !showResult ? (
          <PausedView
            message={pausedMessage}
            onOpenRecover={() => {
              setRecoverError('');
              setRecoverOpen(true);
            }}
          />
        ) : showResult ? (
          savedTicket.isWin ? (
            <TicketCard
              ticket={savedTicket}
              alreadyPlayed={alreadyPlayed}
              onOpenStory={() => setStoryOpen(true)}
            />
          ) : (
            <NoPrizeView ticket={savedTicket} alreadyPlayed={alreadyPlayed} />
          )
        ) : (
          <>
            <section className="animate-fade-up mt-3 text-center">
              <p className="font-display text-[11px] font-light italic uppercase tracking-[0.2em] text-gold-light/90">
                NEW YEAR&apos;S EVE · 31.12 · LA CAÑADA
              </p>
              <h1 className="mt-2 font-display text-[32px] font-black uppercase leading-[0.95] tracking-[-0.02em] text-ink-primary">
                TU AÑO NUEVO{' '}
                <span className="bg-gradient-to-b from-gold-light to-gold-base bg-clip-text text-transparent">
                  EMPIEZA ANTES
                </span>
              </h1>
              <p className="mx-auto mt-2.5 max-w-[280px] text-[14px] leading-snug text-ink-secondary">
                Girá el reloj de las 12 y llevate tu premio.
              </p>
            </section>

            <section className="animate-wheel-in mt-5" style={{ animationDelay: '130ms' }}>
              <RouletteWheel
                wheelRef={roulette.wheelRef}
                pointerRef={roulette.pointerRef}
                isSpinning={roulette.isSpinning}
                winningIndex={roulette.winningIndex}
                onSpinClick={handleOpenLead}
              />
            </section>

            <section
              className="animate-fade-up mt-5 flex flex-col items-center gap-3"
              style={{ animationDelay: '220ms' }}
            >
              <button
                type="button"
                onClick={handleOpenLead}
                disabled={roulette.isSpinning}
                className="btn-gold btn-gold-sheen min-h-[52px] w-full rounded-xl font-display text-[14px] font-black uppercase tracking-[0.12em]"
              >
                {roulette.isSpinning ? 'GIRANDO EL RELOJ...' : 'GIRAR LA RULETA'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setRecoverError('');
                  setRecoverOpen(true);
                }}
                disabled={roulette.isSpinning}
                className="min-h-[44px] px-3 text-[13px] font-medium text-ink-secondary underline decoration-white/20 underline-offset-4 transition-colors hover:text-gold-light disabled:opacity-40"
              >
                Ya giré: ver mi premio
              </button>
            </section>
          </>
        )}

        <SponsorsFooter onOpenLegal={() => setLegalOpen(true)} />
      </main>

      <LeadModal
        open={leadOpen}
        loading={leadLoading}
        serverError={leadError}
        legalOpen={legalOpen}
        onClose={() => setLeadOpen(false)}
        onSubmit={handleLeadSubmit}
        onOpenLegal={() => setLegalOpen(true)}
        onUnlockAudio={sound.unlock}
      />

      <RecoverModal
        open={recoverOpen}
        loading={recoverLoading}
        error={recoverError}
        onClose={() => setRecoverOpen(false)}
        onRecover={handleRecoverSubmit}
      />

      <StoryModeModal
        open={storyOpen}
        ticket={savedTicket}
        onClose={() => setStoryOpen(false)}
      />

      <LegalModal open={legalOpen} onClose={() => setLegalOpen(false)} />
    </div>
  );
}
