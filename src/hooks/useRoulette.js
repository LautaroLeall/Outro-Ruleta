import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { getSegmentIndicesForPrize } from '../config/prizes';

const SEGMENT_ANGLE = 30;

// Smooth deceleration curve mimicking heavy watch/wheel inertia
function easeOutWheel(t) {
  return 1 - Math.pow(1 - t, 4.35);
}

function fireGoldConfetti() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  confetti({
    particleCount: 44,
    spread: 68,
    startVelocity: 28,
    gravity: 0.75,
    ticks: 210,
    origin: { y: 0.56 },
    colors: ['#F3D899', '#D4A143', '#F8F9FA'],
    scalar: 0.85,
  });
}

export function useRoulette({ playTick, playWin, playLose }) {
  const wheelRef = useRef(null);
  const pointerRef = useRef(null);
  const rafRef = useRef(null);
  const timeoutRef = useRef(null);
  const currentAngleRef = useRef(0);

  const [isSpinning, setIsSpinning] = useState(false);
  const [winningIndex, setWinningIndex] = useState(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const spinToPrize = useCallback(
    (prizeId, isWin, onComplete) => {
      if (isSpinning) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const indices = getSegmentIndicesForPrize(prizeId);
      const targetIndex = indices[Math.floor(Math.random() * indices.length)];

      // Segment i occupies [i*30, (i+1)*30] clockwise from 12:00.
      // Rotating wheel clockwise by R brings wheel angle (360 - R % 360) under 12:00 pointer.
      const targetCenter = targetIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
      const safeOffset = (Math.random() * 18 - 9); // ±9° inside the 30° segment
      const desiredMod = (360 - targetCenter + safeOffset + 360) % 360;

      const startAngle = currentAngleRef.current;
      const currentMod = ((startAngle % 360) + 360) % 360;
      const deltaToTarget = (desiredMod - currentMod + 360) % 360;
      const fullSpins = prefersReduced ? 2 : 6 + Math.floor(Math.random() * 3); // 6-8 turns
      const totalDelta = fullSpins * 360 + deltaToTarget;
      const endAngle = startAngle + totalDelta;

      const duration = prefersReduced ? 1600 : 5800 + Math.random() * 600; // 5.8 - 6.4s
      const startTime = performance.now();

      let lastPinSlot = Math.floor(startAngle / SEGMENT_ANGLE);
      let pointerAngle = 0;
      let pointerVel = 0;
      let prevTime = startTime;

      setIsSpinning(true);
      setWinningIndex(null);

      const step = (now) => {
        const elapsed = now - startTime;
        const dt = Math.min((now - prevTime) / 1000, 0.05);
        prevTime = now;

        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutWheel(progress);
        const angle = startAngle + totalDelta * eased;

        currentAngleRef.current = angle;
        if (wheelRef.current) {
          wheelRef.current.style.transform = `rotate3d(0, 0, 1, ${angle}deg)`;
        }

        // Detect crossing every 30° divider pin
        const pinSlot = Math.floor(angle / SEGMENT_ANGLE);
        if (pinSlot > lastPinSlot) {
          lastPinSlot = pinSlot;
          const speedRatio = Math.max(0, 1 - progress);
          pointerAngle = -18 * (0.45 + 0.55 * speedRatio);
          pointerVel = 0;
          playTick?.(speedRatio);
        }

        // Critically-damped spring return for the top pointer
        const stiffness = 260;
        const damping = 18;
        const accel = -stiffness * pointerAngle - damping * pointerVel;
        pointerVel += accel * dt;
        pointerAngle += pointerVel * dt;

        if (pointerRef.current) {
          pointerRef.current.style.transform = `rotate3d(0, 0, 1, ${pointerAngle.toFixed(2)}deg)`;
        }

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          if (pointerRef.current) {
            pointerRef.current.style.transform = 'rotate3d(0, 0, 1, 0deg)';
          }
          currentAngleRef.current = endAngle;
          setWinningIndex(targetIndex);

          if (isWin) {
            playWin?.();
            fireGoldConfetti();
          } else {
            playLose?.();
          }

          timeoutRef.current = setTimeout(() => {
            setIsSpinning(false);
            onComplete?.(targetIndex);
          }, 650);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [isSpinning, playTick, playWin, playLose]
  );

  return {
    wheelRef,
    pointerRef,
    isSpinning,
    winningIndex,
    spinToPrize,
  };
}
