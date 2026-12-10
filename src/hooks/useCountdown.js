import { useEffect, useState } from 'react';
import { ENV } from '../config/env';

function calcRemaining(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    expired: diff <= 0,
    days,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function useCountdown(targetIso = ENV.eventExpiry) {
  const targetMs = new Date(targetIso).getTime();
  const [state, setState] = useState(() => calcRemaining(targetMs));

  useEffect(() => {
    const id = setInterval(() => setState(calcRemaining(targetMs)), 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  return state;
}
