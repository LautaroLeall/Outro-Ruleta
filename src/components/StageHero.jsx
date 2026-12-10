import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowUpRight, Box, ChevronDown } from 'lucide-react';
import { EVENT_DATA, STAGE_CAMS } from '../config/eventData';
import { useCountdown } from '../hooks/useCountdown';
import outroLogo from '../assets/logos/outro.svg';

function CamSceneBackdrop({ camId }) {
  if (camId === 'living') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 52% at 22% 20%, rgba(34,211,238,0.22) 0%, transparent 62%), radial-gradient(ellipse 75% 55% at 84% 76%, rgba(212,161,67,0.24) 0%, transparent 68%), #07090F',
        }}
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-50"
        >
          <defs>
            <linearGradient id="lv-beam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#D4A143" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 540 Q600 430 1200 540" fill="none" stroke="#67E8F9" strokeOpacity="0.28" strokeWidth="1.2" />
          <path d="M0 620 Q600 520 1200 620" fill="none" stroke="#F3D899" strokeOpacity="0.22" strokeWidth="1" />
          <ellipse cx="600" cy="300" rx="340" ry="96" fill="none" stroke="url(#lv-beam)" strokeWidth="2" />
          <circle cx="240" cy="560" r="68" fill="#22D3EE" fillOpacity="0.08" stroke="#67E8F9" strokeOpacity="0.3" />
          <circle cx="960" cy="560" r="68" fill="#22D3EE" fillOpacity="0.08" stroke="#67E8F9" strokeOpacity="0.3" />
          <circle cx="600" cy="610" r="95" fill="#0F1B33" fillOpacity="0.5" stroke="#F3D899" strokeOpacity="0.28" />
        </svg>
      </div>
    );
  }

  if (camId === 'cabina') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 48% at 50% 34%, rgba(236,72,153,0.22) 0%, transparent 62%), radial-gradient(ellipse 90% 60% at 50% 100%, rgba(212,161,67,0.22) 0%, transparent 68%), #06080D',
        }}
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-55"
        >
          <circle cx="600" cy="360" r="160" fill="none" stroke="#F3D899" strokeOpacity="0.38" strokeWidth="1.6" />
          <circle cx="600" cy="360" r="245" fill="none" stroke="#EC4899" strokeOpacity="0.26" strokeWidth="1.2" strokeDasharray="6 10" />
          <circle cx="600" cy="360" r="340" fill="none" stroke="#F3D899" strokeOpacity="0.14" strokeWidth="1" />
          <line x1="160" y1="680" x2="600" y2="360" stroke="#F3D899" strokeOpacity="0.2" />
          <line x1="1040" y1="680" x2="600" y2="360" stroke="#F3D899" strokeOpacity="0.2" />
          <rect x="440" y="545" width="320" height="44" rx="22" fill="#0B0D12" fillOpacity="0.72" stroke="#EC4899" strokeOpacity="0.4" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 88% 54% at 50% -4%, rgba(20,42,86,0.74) 0%, transparent 64%), radial-gradient(ellipse 68% 45% at 50% 56%, rgba(212,161,67,0.22) 0%, transparent 68%), radial-gradient(ellipse 80% 38% at 50% 106%, rgba(158,110,31,0.24) 0%, transparent 64%), #07090F',
      }}
    >
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="ring-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F3D899" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D4A143" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="115" y="185" width="215" height="295" rx="8" fill="#0F1B33" fillOpacity="0.4" stroke="#F3D899" strokeOpacity="0.22" />
        <rect x="870" y="185" width="215" height="295" rx="8" fill="#0F1B33" fillOpacity="0.4" stroke="#F3D899" strokeOpacity="0.22" />
        <circle cx="600" cy="340" r="210" fill="url(#ring-glow)" />
        <circle cx="600" cy="340" r="192" fill="none" stroke="#F3D899" strokeOpacity="0.48" strokeWidth="2.4" />
        <circle cx="600" cy="340" r="172" fill="none" stroke="#D4A143" strokeOpacity="0.26" strokeWidth="1" />
        <line x1="0" y1="610" x2="1200" y2="610" stroke="#F3D899" strokeOpacity="0.16" />
      </svg>
    </div>
  );
}

export function StageHero() {
  const [activeCamId, setActiveCamId] = useState(STAGE_CAMS[0].id);
  const [readyVideos, setReadyVideos] = useState({});
  const [failedVideos, setFailedVideos] = useState({});
  const [failedPosters, setFailedPosters] = useState({});
  const [audioOn, setAudioOn] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const heroRef = useRef(null);
  const bgParallaxRef = useRef(null);
  const videoRefs = useRef({});
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const fwRafRef = useRef(null);
  const fwRunningRef = useRef(false);

  const audioCtxRef = useRef(null);
  const ambientNodesRef = useRef(null);

  const countdown = useCountdown(EVENT_DATA.countdownTarget);
  const activeCam = STAGE_CAMS.find((c) => c.id === activeCamId) || STAGE_CAMS[0];

  // Sync video playback: play active cam, pause hidden cams to save mobile GPU/battery
  useEffect(() => {
    STAGE_CAMS.forEach((cam) => {
      const vid = videoRefs.current[cam.id];
      if (!vid || failedVideos[cam.id]) return;
      if (cam.id === activeCamId) {
        vid.play().catch(() => { });
      } else {
        vid.pause();
      }
    });
  }, [activeCamId, failedVideos, readyVideos]);

  // On-demand canvas fireworks loop (zero idle CPU when no particles are active)
  const startFireworksLoop = useCallback(() => {
    if (fwRunningRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    fwRunningRef.current = true;
    const step = () => {
      const list = particlesRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.984;
        p.vy = p.vy * 0.984 + 0.055;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          list.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha * 0.65;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (list.length > 0) {
        fwRafRef.current = requestAnimationFrame(step);
      } else {
        fwRunningRef.current = false;
        fwRafRef.current = null;
      }
    };

    fwRafRef.current = requestAnimationFrame(step);
  }, []);

  const spawnBurst = useCallback(
    (xRatio, yRatio, count = 42) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cx = canvas.width * xRatio;
      const cy = canvas.height * yRatio;
      const palette = ['#F3D899', '#D4A143', '#FFF5DC', '#E8C26E', '#67E8F9'];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
        const speed = 1.8 + Math.random() * 4.6;
        particlesRef.current.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          alpha: 1,
          decay: 0.01 + Math.random() * 0.011,
          size: 1.5 + Math.random() * 2.2,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
      startFireworksLoop();
    },
    [startFireworksLoop]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = heroRef.current?.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect?.width || window.innerWidth));
      const h = Math.max(480, Math.floor(rect?.height || window.innerHeight));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (fwRafRef.current) cancelAnimationFrame(fwRafRef.current);
      fwRunningRef.current = false;
    };
  }, []);

  // Interactive parallax (mouse + touch) via direct ref transform (60fps, zero re-renders)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = heroRef.current;
    if (!el) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = null;

    const apply = () => {
      curX += (targetX - curX) * 0.09;
      curY += (targetY - curY) * 0.09;
      if (bgParallaxRef.current) {
        bgParallaxRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(1.07)`;
      }
      if (Math.abs(targetX - curX) > 0.08 || Math.abs(targetY - curY) > 0.08) {
        rafId = requestAnimationFrame(apply);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    const updateTarget = (clientX, clientY) => {
      const rect = el.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx)) * -16;
      targetY = Math.max(-1, Math.min(1, ny)) * -11;
      schedule();
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      updateTarget(e.clientX, e.clientY);
    };

    const onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (t) updateTarget(t.clientX, t.clientY);
    };

    const onReset = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onReset, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onReset, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onReset);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onReset);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Continuous nocturnal Web Audio ambient chord + midnight salute chime
  const ensureAudio = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => { });
    }
    return audioCtxRef.current;
  }, []);

  const stopAmbient = useCallback(() => {
    const nodes = ambientNodesRef.current;
    if (!nodes) return;
    try {
      const ctx = audioCtxRef.current;
      if (ctx) {
        nodes.master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      }
      setTimeout(() => {
        nodes.oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // ignore
          }
        });
      }, 450);
    } catch {
      // ignore
    }
    ambientNodesRef.current = null;
  }, []);

  const toggleAudio = () => {
    if (audioOn) {
      stopAmbient();
      setAudioOn(false);
      return;
    }

    const ctx = ensureAudio();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.048, ctx.currentTime + 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(560, ctx.currentTime);
    filter.connect(master);
    master.connect(ctx.destination);

    // Subtle deep midnight chord (D2, A2, F#3, C#4)
    const freqs = [73.42, 110.0, 185.0, 277.18];
    const oscs = freqs.map((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? 0.52 : 0.22, ctx.currentTime);
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    ambientNodesRef.current = { oscs, master };
    setAudioOn(true);
  };

  useEffect(() => {
    return () => stopAmbient();
  }, [stopAmbient]);

  const triggerMidnightSalute = () => {
    setCelebrating(true);
    setTimeout(() => setCelebrating(false), 1800);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced) {
      spawnBurst(0.26, 0.28, 42);
      setTimeout(() => spawnBurst(0.74, 0.24, 44), 200);
      setTimeout(() => spawnBurst(0.5, 0.18, 52), 430);
      setTimeout(() => spawnBurst(0.36, 0.34, 34), 680);

      confetti({
        particleCount: 48,
        spread: 80,
        startVelocity: 32,
        gravity: 0.72,
        origin: { y: 0.34 },
        colors: ['#F3D899', '#D4A143', '#F8F9FA', '#67E8F9'],
        scalar: 0.84,
      });
    }

    if (audioOn && audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      [587.33, 880, 1174.66, 1479.98].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.075);
        g.gain.setValueAtTime(0.0001, now + idx * 0.075);
        g.gain.linearRampToValueAtTime(0.085, now + idx * 0.075 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.8);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + idx * 0.075);
        osc.stop(now + idx * 0.075 + 0.85);
      });
    }
  };

  const units = [
    { value: String(countdown.days).padStart(2, '0'), label: 'DÍAS' },
    { value: countdown.hours, label: 'HS' },
    { value: countdown.minutes, label: 'MIN' },
    { value: countdown.seconds, label: 'SEG' },
  ];

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-night"
    >
      {/* Multi-camera parallax stage layer with cinematic opacity + scale crossfade */}
      <div
        ref={bgParallaxRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{ transform: 'translate3d(0,0,0) scale(1.07)' }}
      >
        {STAGE_CAMS.map((cam) => {
          const isActive = cam.id === activeCamId;
          const videoReady = Boolean(readyVideos[cam.id]);
          const videoBroken = Boolean(failedVideos[cam.id]);
          const posterBroken = Boolean(failedPosters[cam.id]);

          return (
            <div
              key={cam.id}
              className={`absolute inset-0 transition-all duration-700 ease-out will-change-transform ${isActive ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'
                }`}
            >
              <CamSceneBackdrop camId={cam.id} />

              {!posterBroken && (
                <img
                  src={cam.posterSrc}
                  alt=""
                  onError={() =>
                    setFailedPosters((prev) => ({ ...prev, [cam.id]: true }))
                  }
                  className="absolute inset-0 h-full w-full object-cover opacity-60"
                />
              )}

              {!videoBroken && (
                <video
                  ref={(node) => {
                    videoRefs.current[cam.id] = node;
                  }}
                  src={cam.videoSrc}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster={posterBroken ? undefined : cam.posterSrc}
                  onLoadedData={() =>
                    setReadyVideos((prev) => ({ ...prev, [cam.id]: true }))
                  }
                  onError={() =>
                    setFailedVideos((prev) => ({ ...prev, [cam.id]: true }))
                  }
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${videoReady ? 'opacity-65' : 'opacity-0'
                    }`}
                />
              )}
            </div>
          );
        })}

        {/* Editorial legibility vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,9,15,0.78) 0%, rgba(7,9,15,0.34) 38%, rgba(7,9,15,0.68) 76%, #07090F 100%)',
          }}
        />
      </div>

      {/* Fireworks Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* TOP HUD */}
      <header className="animate-header-in relative z-20 mx-auto flex w-full max-w-[1160px] items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-6">
        <a href="#top" aria-label="OUTRO inicio" className="shrink-0">
          <img
            src={outroLogo}
            alt="OUTRO New Year's Eve"
            className="h-8 w-auto select-none object-contain sm:h-10"
            draggable={false}
          />
        </a>

        <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-void/70 px-3.5 py-1.5 backdrop-blur-md md:inline-flex">
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: activeCam.accent }}
          />
          <span className="tabular-nums font-mono text-[11px] font-semibold tracking-[0.16em] text-gold-light">
            {activeCam.camCode}
          </span>
          <span className="text-[11px] text-ink-secondary">· {activeCam.zoneTag}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerMidnightSalute}
            aria-label="Disparar celebración 00:00"
            className={`tabular-nums flex h-10 items-center justify-center rounded-full border px-3.5 font-mono text-[12px] font-bold tracking-[0.12em] backdrop-blur-md transition-all duration-150 active:scale-95 ${celebrating
              ? 'border-gold-light bg-gold-base/30 text-gold-light shadow-[0_0_20px_rgba(243,216,153,0.45)]'
              : 'border-gold-light/35 bg-void/75 text-gold-light hover:border-gold-light'
              }`}
          >
            00:00
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Silenciar audio ambiente' : 'Activar audio ambiente'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border text-[17px] leading-none backdrop-blur-md transition-all duration-150 active:scale-95 ${audioOn
              ? 'border-gold-light bg-gold-base/25 text-gold-light shadow-[0_0_16px_rgba(243,216,153,0.35)]'
              : 'border-white/15 bg-void/75 text-ink-secondary hover:border-gold-light/45 hover:text-gold-light'
              }`}
          >
            <span aria-hidden="true" className={audioOn ? 'animate-pulse' : 'opacity-65'}>
              ♪
            </span>
          </button>
        </div>
      </header>

      {/* CENTER HERO */}
      <div className="relative z-20 mx-auto my-auto flex w-full max-w-[780px] flex-col items-center px-4 py-8 text-center sm:px-6">
        <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-gold-light/25 bg-void/65 px-3.5 py-1.5 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-light" />
          <span className="font-display text-[10px] font-light italic uppercase tracking-[0.22em] text-gold-light sm:text-[11px]">
            {EVENT_DATA.dateShort} · {EVENT_DATA.hours} · {EVENT_DATA.venue}
          </span>
        </div>

        <h1
          className="animate-fade-up mt-5 font-display text-[36px] font-black uppercase leading-[0.94] tracking-[-0.025em] text-ink-primary sm:text-[56px] md:text-[64px]"
          style={{ animationDelay: '70ms' }}
        >
          RECIBÍ EL AÑO{' '}
          <span className="block bg-gradient-to-b from-gold-light via-gold-base to-gold-deep bg-clip-text text-transparent">
            EN EL ANILLO
          </span>
        </h1>

        <p
          className="animate-fade-up mt-3 max-w-[470px] text-[14px] leading-relaxed text-ink-secondary sm:text-[16px]"
          style={{ animationDelay: '130ms' }}
        >
          {EVENT_DATA.venue}, Yerba Buena. Tres cámaras en vivo, recorrido 3D interactivo
          del escenario y sectores VIP frente a El Anillo.
        </p>

        {/* Live Countdown to 01.01.2027 00:00 */}
        <div
          className="animate-fade-up mt-6 grid w-full max-w-[380px] grid-cols-4 gap-2 sm:max-w-[440px] sm:gap-3"
          style={{ animationDelay: '180ms' }}
          aria-label="Cuenta regresiva hacia las 00:00 del Año Nuevo"
        >
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-xl border border-gold-light/20 bg-void/75 px-2 py-3 backdrop-blur-md sm:py-3.5"
            >
              <span className="tabular-nums block font-display text-[24px] font-black leading-none tracking-[-0.02em] text-gold-light sm:text-[30px]">
                {u.value}
              </span>
              <span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
                {u.label}
              </span>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div
          className="animate-fade-up mt-7 flex w-full max-w-[460px] flex-col gap-2.5 sm:flex-row"
          style={{ animationDelay: '240ms' }}
        >
          <a
            href={EVENT_DATA.ticketsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold btn-gold-sheen flex h-[52px] flex-1 items-center justify-center gap-2 rounded-xl px-5 font-display text-[13px] font-black uppercase tracking-[0.12em]"
          >
            COMPRAR ENTRADAS
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <a
            href="#escenario-3d"
            className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-void/75 px-5 font-display text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-primary backdrop-blur-md transition-all duration-150 hover:border-gold-light/50 hover:text-gold-light active:scale-[0.98]"
          >
            <Box className="h-4 w-4 text-gold-light" />
            ESCENARIO 3D VIP
            <ChevronDown className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* BOTTOM MULTI-CAMERA SELECTOR */}
      <div className="relative z-20 mx-auto w-full max-w-[680px] px-4 pb-6 sm:px-6 sm:pb-8">
        <div className="rounded-2xl border border-white/12 bg-void/80 p-2 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between px-2 pt-0.5 text-[10px]">
            <span className="tabular-nums flex items-center gap-1.5 font-mono font-semibold uppercase tracking-[0.14em] text-gold-light">
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: activeCam.accent }}
              />
              {activeCam.camCode}
            </span>
            <span className="truncate pl-2 text-ink-secondary">{activeCam.zoneTag}</span>
          </div>

          <div
            className="grid grid-cols-3 gap-1.5"
            role="tablist"
            aria-label="Selector de cámaras del evento"
          >
            {STAGE_CAMS.map((cam, idx) => {
              const selected = cam.id === activeCamId;
              return (
                <button
                  key={cam.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCamId(cam.id)}
                  className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition-all duration-200 active:scale-[0.98] ${selected
                    ? 'border border-gold-light/55 bg-gold-base/15 text-gold-light'
                    : 'border border-transparent bg-white/[0.03] text-ink-secondary hover:bg-white/[0.07] hover:text-ink-primary'
                    }`}
                >
                  <span className="font-mono text-[9px] tracking-[0.16em] opacity-70">
                    CAM 0{idx + 1}
                  </span>
                  <span className="mt-0.5 font-display text-[12px] font-extrabold uppercase tracking-[0.08em]">
                    {cam.label}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 px-2 pb-0.5 text-center text-[11px] leading-snug text-ink-secondary">
            {activeCam.caption}
          </p>
        </div>
      </div>
    </section>
  );
}
