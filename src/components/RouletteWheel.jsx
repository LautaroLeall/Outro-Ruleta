import { ROMAN_HOURS, WHEEL_SEGMENTS } from '../config/prizes';

const CX = 210;
const CY = 210;
const OUTER_R = 204;
const BEZEL_INNER_R = 166;
const WHEEL_R = 162;
const SEG_ANGLE = 30;

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function slicePath(index) {
  const startDeg = index * SEG_ANGLE;
  const endDeg = startDeg + SEG_ANGLE;
  const p1 = polar(CX, CY, WHEEL_R, startDeg);
  const p2 = polar(CX, CY, WHEEL_R, endDeg);
  return `M ${CX} ${CY} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${WHEEL_R} ${WHEEL_R} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
}

function getSliceColors(variant) {
  if (variant === 'gold') {
    return {
      fill: 'url(#seg-gold)',
      line1: '#0B0D12',
      line2: '#0B0D12',
    };
  }
  if (variant === 'void') {
    return {
      fill: 'url(#seg-void)',
      line1: '#9CA3B2',
      line2: '#6B7280',
    };
  }
  return {
    fill: 'url(#seg-midnight)',
    line1: '#F8F9FA',
    line2: '#F3D899',
  };
}

export function RouletteWheel({
  wheelRef,
  pointerRef,
  isSpinning,
  winningIndex,
  onSpinClick,
  disabled = false,
}) {
  return (
    <div className="relative mx-auto w-full max-w-[348px] aspect-square select-none">
      {/* Subtle breathing ambient horizon halo behind watch bezel */}
      <div
        aria-hidden="true"
        className="animate-aura-breathe pointer-events-none absolute inset-3 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(212,161,67,0.22) 0%, rgba(15,27,51,0.22) 56%, transparent 74%)',
          filter: 'blur(20px)',
        }}
      />

      {/* LAYER 1 (Fixed): Horological outer bezel + Roman numerals I-XI */}
      <svg
        viewBox="0 0 420 420"
        className="relative z-10 h-full w-full drop-shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
        role="img"
        aria-label="Ruleta reloj OUTRO de 12 segmentos"
      >
        <defs>
          <linearGradient id="bezel-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3D899" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#D4A143" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#9E6E1F" stopOpacity="0.7" />
          </linearGradient>

          <radialGradient id="bezel-face" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#141C30" />
            <stop offset="100%" stopColor="#07090F" />
          </radialGradient>

          <linearGradient id="seg-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3D899" />
            <stop offset="55%" stopColor="#D4A143" />
            <stop offset="100%" stopColor="#A67622" />
          </linearGradient>

          <radialGradient id="seg-midnight" cx="50%" cy="50%" r="75%">
            <stop offset="0%" stopColor="#15284E" />
            <stop offset="100%" stopColor="#0B152A" />
          </radialGradient>

          <radialGradient id="seg-void" cx="50%" cy="50%" r="75%">
            <stop offset="0%" stopColor="#131620" />
            <stop offset="100%" stopColor="#080A0F" />
          </radialGradient>

          <radialGradient id="pin-metal" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF5D6" />
            <stop offset="55%" stopColor="#D4A143" />
            <stop offset="100%" stopColor="#7A5214" />
          </radialGradient>
        </defs>

        {/* Outer watch case */}
        <circle
          cx={CX}
          cy={CY}
          r={OUTER_R}
          fill="url(#bezel-face)"
          stroke="url(#bezel-rim)"
          strokeWidth="1.5"
        />

        {/* Subtle inner bezel ring */}
        <circle
          cx={CX}
          cy={CY}
          r={BEZEL_INNER_R}
          fill="#07090F"
          stroke="rgba(243,216,153,0.28)"
          strokeWidth="1"
        />

        {/* 60 watch minute ticks */}
        <g aria-hidden="true">
          {Array.from({ length: 60 }).map((_, i) => {
            const deg = i * 6;
            const isHour = i % 5 === 0;
            const pOut = polar(CX, CY, OUTER_R - 4, deg);
            const pIn = polar(CX, CY, isHour ? OUTER_R - 11 : OUTER_R - 8, deg);
            return (
              <line
                key={i}
                x1={pIn.x}
                y1={pIn.y}
                x2={pOut.x}
                y2={pOut.y}
                stroke={isHour ? 'rgba(243,216,153,0.65)' : 'rgba(255,255,255,0.16)'}
                strokeWidth={isHour ? '1.3' : '0.8'}
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* Roman numerals I - XI (XII replaced by top golden pointer) */}
        <g aria-hidden="true">
          {ROMAN_HOURS.map((numeral, idx) => {
            if (!numeral) return null;
            const deg = idx * 30;
            const pos = polar(CX, CY, 181, deg);
            return (
              <text
                key={numeral}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#E8CE90"
                fillOpacity="0.9"
                fontFamily="Cinzel, serif"
                fontWeight="600"
                fontSize="12.5"
                letterSpacing="0.04em"
              >
                {numeral}
              </text>
            );
          })}
        </g>

        {/* LAYER 2 (Rotating): 12 symmetric segments + pins */}
        <g
          ref={wheelRef}
          style={{
            transformOrigin: `${CX}px ${CY}px`,
            willChange: 'transform',
          }}
        >
          {WHEEL_SEGMENTS.map((seg) => {
            const colors = getSliceColors(seg.variant);
            const midDeg = seg.index * SEG_ANGLE + SEG_ANGLE / 2;
            const isWinner = winningIndex === seg.index;

            return (
              <g key={seg.index}>
                <path
                  d={slicePath(seg.index)}
                  fill={colors.fill}
                  stroke={isWinner ? '#F3D899' : 'rgba(243,216,153,0.28)'}
                  strokeWidth={isWinner ? '2.2' : '0.9'}
                />

                {isWinner && (
                  <path
                    d={slicePath(seg.index)}
                    fill="rgba(243,216,153,0.22)"
                    pointerEvents="none"
                  />
                )}

                <g transform={`rotate(${midDeg - 90} ${CX} ${CY})`}>
                  <text
                    x={CX + 104}
                    y={CY - 4.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={colors.line1}
                    fontFamily="Montserrat, sans-serif"
                    fontWeight="800"
                    fontSize="9.2"
                    letterSpacing="0.04em"
                  >
                    {seg.label[0]}
                  </text>
                  <text
                    x={CX + 104}
                    y={CY + 7.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={colors.line2}
                    fontFamily="Montserrat, sans-serif"
                    fontWeight="900"
                    fontSize="10.4"
                    letterSpacing="0.03em"
                  >
                    {seg.label[1]}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Inner rim divider */}
          <circle
            cx={CX}
            cy={CY}
            r={WHEEL_R}
            fill="none"
            stroke="rgba(243,216,153,0.4)"
            strokeWidth="1"
          />

          {/* 12 metallic watch pins at every 30° separator */}
          {Array.from({ length: 12 }).map((_, i) => {
            const p = polar(CX, CY, WHEEL_R - 4, i * SEG_ANGLE);
            return (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r="3.2"
                fill="url(#pin-metal)"
                stroke="#07090F"
                strokeWidth="0.7"
              />
            );
          })}
        </g>

        {/* Subtle metallic collar around center button */}
        <circle
          cx={CX}
          cy={CY}
          r="46"
          fill="#07090F"
          stroke="url(#bezel-rim)"
          strokeWidth="1.5"
        />
      </svg>

      {/* LAYER 3A (Fixed top): Mechanical bouncing golden pointer at 12:00 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[2px] z-30 -translate-x-1/2"
      >
        <div
          ref={pointerRef}
          style={{ transformOrigin: '50% 22%', willChange: 'transform' }}
        >
          <svg
            width="30"
            height="40"
            viewBox="0 0 30 40"
            className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
          >
            <defs>
              <linearGradient id="ptr-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF0C4" />
                <stop offset="50%" stopColor="#D4A143" />
                <stop offset="100%" stopColor="#8A5D16" />
              </linearGradient>
            </defs>
            <path
              d="M15 38 L4 11 C4 5.5 8.9 2 15 2 C21.1 2 26 5.5 26 11 Z"
              fill="url(#ptr-gold)"
              stroke="#07090F"
              strokeWidth="1.2"
            />
            <circle cx="15" cy="11" r="3.4" fill="#0B0D12" stroke="#F3D899" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* LAYER 3B (Fixed center): Tactile GIRAR medallion button */}
      <button
        type="button"
        onClick={onSpinClick}
        disabled={isSpinning || disabled}
        aria-label={isSpinning ? 'Girando la ruleta' : 'Girar la ruleta'}
        className={`absolute left-1/2 top-1/2 z-20 flex h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold-light/70 bg-gradient-to-b from-[#1A2030] to-[#080A10] text-gold-light shadow-[0_8px_22px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(243,216,153,0.45)] transition-all duration-150 hover:border-gold-light hover:brightness-110 active:scale-[0.95] disabled:cursor-default disabled:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-night ${!isSpinning && !disabled ? 'animate-core-pulse' : ''
          }`}
      >
        <span className="font-display text-[11px] font-black tracking-[0.16em]">
          {isSpinning ? '···' : 'GIRAR'}
        </span>
      </button>
    </div>
  );
}
