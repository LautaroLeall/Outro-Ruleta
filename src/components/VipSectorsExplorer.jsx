import { useState } from 'react';
import { Check, Lock, MessageCircle } from 'lucide-react';
import {
  EVENT_DATA,
  RESERVATION_STEPS,
  VIP_SECTORS,
} from '../config/eventData';
import { useScrollReveal } from '../hooks/useScrollReveal';

function OutroRingMap({ activeSectorId, onSelectSector }) {
  const isSernova = activeSectorId === 'sernova';
  const isAbsolut = activeSectorId === 'absolut';
  const isOutro = activeSectorId === 'outro';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#080B12] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
        <span>ESQUEMA INTERACTIVO</span>
        <span className="text-gold-light">EL ANILLO DE OUTRO</span>
      </div>

      <svg
        viewBox="0 0 520 350"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Mapa interactivo de sectores VIP en El Anillo de OUTRO"
      >
        <defs>
          <radialGradient id="map-ring-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4A143" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#080B12" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Giant screens top left & top right */}
        <rect
          x="36"
          y="20"
          width="116"
          height="20"
          rx="4"
          fill="#11192B"
          stroke="rgba(243,216,153,0.35)"
        />
        <text
          x="94"
          y="33"
          textAnchor="middle"
          fill="#9CA3B2"
          fontSize="8.5"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
          letterSpacing="1.2"
        >
          PANTALLA GIGANTE
        </text>

        <rect
          x="368"
          y="20"
          width="116"
          height="20"
          rx="4"
          fill="#11192B"
          stroke="rgba(243,216,153,0.35)"
        />
        <text
          x="426"
          y="33"
          textAnchor="middle"
          fill="#9CA3B2"
          fontSize="8.5"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
          letterSpacing="1.2"
        >
          PANTALLA GIGANTE
        </text>

        {/* Central Stage + DJ Booth */}
        <rect
          x="194"
          y="16"
          width="132"
          height="32"
          rx="8"
          fill="#131B2E"
          stroke="#F3D899"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <text
          x="260"
          y="35"
          textAnchor="middle"
          fill="#F3D899"
          fontSize="10"
          fontFamily="Montserrat, sans-serif"
          fontWeight="800"
          letterSpacing="1.5"
        >
          CABINA DJ
        </text>

        {/* SECTOR OUTRO — 2 Private Boxes flanking DJ Booth (SOLD OUT) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Seleccionar Sector OUTRO (Sold Out)"
          onClick={() => onSelectSector('outro')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectSector('outro');
            }
          }}
          className="cursor-pointer outline-none"
        >
          <rect
            x="126"
            y="54"
            width="78"
            height="42"
            rx="8"
            fill={isOutro ? 'rgba(244,63,94,0.22)' : 'rgba(255,255,255,0.04)'}
            stroke={isOutro ? '#FB7185' : 'rgba(255,255,255,0.2)'}
            strokeWidth={isOutro ? '1.8' : '1'}
          />
          <rect
            x="316"
            y="54"
            width="78"
            height="42"
            rx="8"
            fill={isOutro ? 'rgba(244,63,94,0.22)' : 'rgba(255,255,255,0.04)'}
            stroke={isOutro ? '#FB7185' : 'rgba(255,255,255,0.2)'}
            strokeWidth={isOutro ? '1.8' : '1'}
          />
          <text x="165" y="73" textAnchor="middle" fill={isOutro ? '#FECDD3' : '#9CA3B2'} fontSize="8.5" fontFamily="Montserrat, sans-serif" fontWeight="800">
            BOX OUTRO
          </text>
          <text x="165" y="86" textAnchor="middle" fill="#FB7185" fontSize="7.5" fontFamily="Inter, sans-serif" fontWeight="700">
            SOLD OUT
          </text>
          <text x="355" y="73" textAnchor="middle" fill={isOutro ? '#FECDD3' : '#9CA3B2'} fontSize="8.5" fontFamily="Montserrat, sans-serif" fontWeight="800">
            BOX OUTRO
          </text>
          <text x="355" y="86" textAnchor="middle" fill="#FB7185" fontSize="7.5" fontFamily="Inter, sans-serif" fontWeight="700">
            SOLD OUT
          </text>
        </g>

        {/* SECTOR ABSOLUT — Backstage (Mesas 3 a 12) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Seleccionar Sector Absolut"
          onClick={() => onSelectSector('absolut')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectSector('absolut');
            }
          }}
          className="cursor-pointer outline-none"
        >
          <path
            d="M150 112 H370 C380 112 386 118 386 128 V156 C386 164 380 170 370 170 H150 C140 170 134 164 134 156 V128 C134 118 140 112 150 112 Z"
            fill={isAbsolut ? 'rgba(212,161,67,0.25)' : 'rgba(15,27,51,0.55)'}
            stroke={isAbsolut ? '#F3D899' : 'rgba(243,216,153,0.3)'}
            strokeWidth={isAbsolut ? '2' : '1'}
          />
          <text
            x="260"
            y="138"
            textAnchor="middle"
            fill={isAbsolut ? '#F3D899' : '#F8F9FA'}
            fontSize="11"
            fontFamily="Montserrat, sans-serif"
            fontWeight="800"
            letterSpacing="1.2"
          >
            SECTOR ABSOLUT
          </text>
          <text
            x="260"
            y="155"
            textAnchor="middle"
            fill="#9CA3B2"
            fontSize="9"
            fontFamily="Inter, sans-serif"
          >
            Backstage · Mesas 3 a 12
          </text>
        </g>

        {/* Central Architectural Ring + Dancefloor */}
        <circle cx="260" cy="252" r="76" fill="url(#map-ring-aura)" />
        <circle
          cx="260"
          cy="252"
          r="64"
          fill="rgba(11,13,18,0.8)"
          stroke="#F3D899"
          strokeOpacity="0.65"
          strokeWidth="2"
        />
        <circle
          cx="260"
          cy="252"
          r="52"
          fill="none"
          stroke="#D4A143"
          strokeOpacity="0.28"
          strokeDasharray="4 6"
        />
        <text
          x="260"
          y="248"
          textAnchor="middle"
          fill="#F3D899"
          fontSize="10.5"
          fontFamily="Montserrat, sans-serif"
          fontWeight="900"
          letterSpacing="1.6"
        >
          EL ANILLO
        </text>
        <text
          x="260"
          y="264"
          textAnchor="middle"
          fill="#9CA3B2"
          fontSize="8.5"
          fontFamily="Inter, sans-serif"
          letterSpacing="1"
        >
          PISTA CENTRAL
        </text>

        {/* SECTOR SERNOVA — Left & Right Wings (Mesas 13 a 36) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Seleccionar Sector Sernova"
          onClick={() => onSelectSector('sernova')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectSector('sernova');
            }
          }}
          className="cursor-pointer outline-none"
        >
          <rect
            x="24"
            y="120"
            width="92"
            height="196"
            rx="14"
            fill={isSernova ? 'rgba(212,161,67,0.25)' : 'rgba(15,27,51,0.55)'}
            stroke={isSernova ? '#F3D899' : 'rgba(243,216,153,0.3)'}
            strokeWidth={isSernova ? '2' : '1'}
          />
          <rect
            x="404"
            y="120"
            width="92"
            height="196"
            rx="14"
            fill={isSernova ? 'rgba(212,161,67,0.25)' : 'rgba(15,27,51,0.55)'}
            stroke={isSernova ? '#F3D899' : 'rgba(243,216,153,0.3)'}
            strokeWidth={isSernova ? '2' : '1'}
          />
          <text
            x="70"
            y="212"
            textAnchor="middle"
            fill={isSernova ? '#F3D899' : '#F8F9FA'}
            fontSize="10"
            fontFamily="Montserrat, sans-serif"
            fontWeight="800"
          >
            SERNOVA
          </text>
          <text x="70" y="228" textAnchor="middle" fill="#9CA3B2" fontSize="8.5" fontFamily="Inter, sans-serif">
            Mesas 13–24
          </text>

          <text
            x="450"
            y="212"
            textAnchor="middle"
            fill={isSernova ? '#F3D899' : '#F8F9FA'}
            fontSize="10"
            fontFamily="Montserrat, sans-serif"
            fontWeight="800"
          >
            SERNOVA
          </text>
          <text x="450" y="228" textAnchor="middle" fill="#9CA3B2" fontSize="8.5" fontFamily="Inter, sans-serif">
            Mesas 25–36
          </text>
        </g>
      </svg>

      <p className="mt-2 text-center text-[11px] text-ink-secondary">
        Tocá cualquier sector en el mapa o elegilo en las pestañas para ver qué incluye.
      </p>
    </div>
  );
}

export function VipSectorsExplorer() {
  const [sectorId, setSectorId] = useState('sernova');
  const [optionId, setOptionId] = useState('A');
  const { ref, visible } = useScrollReveal({ threshold: 0.08 });

  const sector = VIP_SECTORS.find((s) => s.id === sectorId) || VIP_SECTORS[0];
  const currentOption =
    sector.options.find((o) => o.id === optionId) || sector.options[0] || null;

  const handleSectorSelect = (id) => {
    setSectorId(id);
    setOptionId('A');
  };

  const whatsappText = currentOption
    ? encodeURIComponent(
      `Hola! Quiero consultar tarifa vigente y reservar en OUTRO 31.12 — ${sector.name} (${currentOption.label} · ${currentOption.capacity}).`
    )
    : '';
  const whatsappUrl = `https://wa.me/${EVENT_DATA.whatsappProduccion}?text=${whatsappText}`;

  return (
    <section
      id="sectores-vip"
      ref={ref}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} relative mx-auto w-full max-w-[1120px] px-4 py-16 sm:px-6 sm:py-24`}
    >
      {/* Section Header */}
      <div className="max-w-[640px]">
        <p className="font-display text-[11px] font-light italic uppercase tracking-[0.24em] text-gold-light">
          MESAS PRIVADAS · EXPERIENCIA VIP
        </p>
        <h2 className="mt-2 font-display text-[30px] font-black uppercase leading-[0.96] tracking-[-0.02em] text-ink-primary sm:text-[42px]">
          EXPLORÁ LOS SECTORES{' '}
          <span className="text-gold-light">DE EL ANILLO</span>
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-secondary sm:text-[15px]">
          Elegí tu ubicación frente al escenario principal y compará las opciones A y B
          para reservar con producción.
        </p>
      </div>

      {/* Sector Selector Tabs */}
      <div
        className="mt-7 grid grid-cols-3 gap-2 sm:max-w-[480px]"
        role="tablist"
        aria-label="Sectores VIP"
      >
        {VIP_SECTORS.map((s) => {
          const active = s.id === sectorId;
          const soldOut = s.status === 'soldout';
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSectorSelect(s.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-2 py-2 transition-all duration-200 active:scale-[0.98] ${active
                ? soldOut
                  ? 'border-rose-400/60 bg-rose-950/35 text-rose-200'
                  : 'border-gold-light/65 bg-gold-base/15 text-gold-light'
                : 'border-white/12 bg-surface/75 text-ink-secondary hover:border-white/25 hover:text-ink-primary'
                }`}
            >
              <span className="font-display text-[12px] font-extrabold uppercase tracking-[0.08em] sm:text-[13px]">
                {s.shortName}
              </span>
              {soldOut && (
                <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-rose-400">
                  Sold Out
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Map + Active Sector Details */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_1fr] lg:items-start">
        <OutroRingMap
          activeSectorId={sectorId}
          onSelectSector={handleSectorSelect}
        />

        {/* Detail Card */}
        <div
          key={`${sector.id}-${currentOption?.id || 'soldout'}`}
          className="animate-fade-up rounded-2xl border border-gold-light/20 bg-surface/90 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="font-display text-[22px] font-black uppercase tracking-[-0.01em] text-ink-primary sm:text-[26px]">
                {sector.name}
              </h3>
              <p className="mt-1 text-[13px] font-medium text-gold-light/90">
                {sector.location}
              </p>
            </div>

            {sector.status === 'soldout' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/45 bg-rose-950/45 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-300">
                <Lock className="h-3 w-3" />
                SOLD OUT
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-gold-light/35 bg-gold-base/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-gold-light">
                DISPONIBLE
              </span>
            )}
          </div>

          {sector.status === 'soldout' ? (
            <div className="py-6">
              <p className="font-display text-[18px] font-extrabold leading-snug text-ink-primary">
                {sector.summary}
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                Todavía podés asegurar tu mesa en los sectores disponibles frente al
                anillo o en backstage.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSectorSelect('absolut')}
                  className="min-h-[46px] rounded-xl border border-gold-light/40 bg-gold-base/10 px-3 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-gold-light transition-colors hover:bg-gold-base/20 active:scale-[0.98]"
                >
                  Ver Absolut
                </button>
                <button
                  type="button"
                  onClick={() => handleSectorSelect('sernova')}
                  className="min-h-[46px] rounded-xl border border-white/15 bg-white/5 px-3 font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-primary transition-colors hover:border-white/35 active:scale-[0.98]"
                >
                  Ver Sernova
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="mt-4 text-[13px] leading-relaxed text-ink-secondary">
                {sector.summary}
              </p>

              {/* Option A / Option B toggle */}
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-night/75 p-1">
                {sector.options.map((opt) => {
                  const selected = opt.id === currentOption?.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOptionId(opt.id)}
                      className={`min-h-[42px] rounded-lg px-3 py-2 text-center font-display text-[12px] font-extrabold uppercase tracking-[0.1em] transition-all duration-150 ${selected
                        ? 'bg-gradient-to-b from-gold-light to-gold-base text-void shadow-md'
                        : 'text-ink-secondary hover:text-ink-primary'
                        }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Perks list */}
              {currentOption && (
                <div className="mt-5">
                  <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-secondary">
                    <span>INCLUYE ({currentOption.label})</span>
                    <span className="text-gold-light">{currentOption.capacity}</span>
                  </div>

                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {currentOption.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2 text-[13px] leading-snug text-ink-primary/90"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold btn-gold-sheen mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-4 font-display text-[13px] font-black uppercase tracking-[0.1em]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                Consultar tarifa vigente y reservar
              </a>
            </>
          )}
        </div>
      </div>

      {/* 4 Reservation Steps */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {RESERVATION_STEPS.map((item) => (
          <div
            key={item.step}
            className="rounded-xl border border-white/10 bg-surface/65 p-4"
          >
            <span className="tabular-nums font-mono text-[11px] font-bold tracking-[0.18em] text-gold-light">
              PASO {item.step}
            </span>
            <p className="mt-1.5 font-display text-[14px] font-extrabold uppercase text-ink-primary">
              {item.title}
            </p>
            <p className="mt-1 text-[12px] leading-snug text-ink-secondary">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
