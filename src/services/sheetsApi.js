import { ENV } from '../config/env';
import { PRIZE_CATALOG } from '../config/prizes';
import {
  getOrCreateDeviceId,
  normalizeDni,
  normalizeEmail,
  normalizeGmailForMatch,
  normalizeInstagram,
  normalizeNameForMatch,
  normalizeWhatsAppAR,
} from '../utils/normalize';

const MOCK_DB_KEY = 'outro_nye_mock_participants';
const MOCK_STOCK_KEY = 'outro_nye_mock_stock';
export const LOCAL_TICKET_KEY = 'outro_nye_ticket';

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function generateMockCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `OUT-${pick(4)}-${pick(2)}`;
}

function readMockParticipants() {
  try {
    return JSON.parse(localStorage.getItem(MOCK_DB_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeMockParticipants(list) {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(list));
}

function readMockStock() {
  try {
    const saved = JSON.parse(localStorage.getItem(MOCK_STOCK_KEY) || 'null');
    if (saved) return saved;
  } catch {
    // ignore
  }
  const initial = {};
  Object.values(PRIZE_CATALOG).forEach((p) => {
    initial[p.id] = { total: p.mockStock, delivered: 0, active: true };
  });
  return initial;
}

function pickWeightedPrize(stock) {
  const available = Object.values(PRIZE_CATALOG).filter((p) => {
    const s = stock[p.id];
    return s && s.active && s.delivered < s.total && p.weight > 0;
  });
  if (available.length === 0) return null;

  const totalWeight = available.reduce((acc, p) => acc + p.weight, 0);
  let r = Math.random() * totalWeight;
  for (const p of available) {
    r -= p.weight;
    if (r <= 0) return p;
  }
  return available[available.length - 1];
}

async function mockSpin(payload) {
  await delay(600);

  if (payload.website) {
    return { status: 'ERROR', code: 'BOT_DETECTED', message: 'Solicitud rechazada.' };
  }

  const email = normalizeEmail(payload.email);
  const emailKey = normalizeGmailForMatch(email);
  const whatsapp = normalizeWhatsAppAR(payload.whatsapp);
  const dni = normalizeDni(payload.dni);
  const nameKey = normalizeNameForMatch(payload.name);
  const waLast4 = whatsapp.slice(-4);
  const participants = readMockParticipants();

  // Strict 4-way OR duplicate check
  const existing = participants.find((p) => {
    const pNameKey = p.nameKey || normalizeNameForMatch(p.ticket?.name || '');
    const pLast4 = String(p.whatsapp || '').slice(-4);
    return (
      p.emailKey === emailKey ||
      p.whatsapp === whatsapp ||
      (dni && p.dni && p.dni === dni) ||
      (nameKey && pNameKey === nameKey && waLast4.length === 4 && pLast4 === waLast4)
    );
  });

  if (existing) {
    return { status: 'ALREADY_PLAYED', ticket: existing.ticket };
  }

  const stock = readMockStock();
  const prize = pickWeightedPrize(stock);
  if (!prize) {
    return {
      status: 'PROMO_CLOSED',
      message: 'Se agotó el stock de premios de esta tanda.',
    };
  }

  stock[prize.id].delivered += 1;
  localStorage.setItem(MOCK_STOCK_KEY, JSON.stringify(stock));

  const ticket = {
    code: prize.isWin ? generateMockCode() : null,
    prizeId: prize.id,
    prizeTitle: prize.title,
    prizeDescription: prize.description,
    isWin: prize.isWin,
    name: payload.name.trim(),
    dni,
    email,
    whatsapp,
    instagram: normalizeInstagram(payload.instagram),
    createdAt: new Date().toISOString(),
  };

  participants.push({ emailKey, whatsapp, dni, nameKey, ticket });
  writeMockParticipants(participants);

  return { status: 'OK', ticket };
}

async function mockRecover({ email, whatsappLast4 }) {
  await delay(450);
  const emailKey = normalizeGmailForMatch(email);
  const last4 = String(whatsappLast4 || '').replace(/\D/g, '').slice(-4);
  const participants = readMockParticipants();

  const found = participants.find(
    (p) => p.emailKey === emailKey && String(p.whatsapp || '').slice(-4) === last4
  );

  if (!found) {
    return {
      status: 'NOT_FOUND',
      message: 'No encontramos un giro con ese mail y esos últimos 4 dígitos de WhatsApp.',
    };
  }
  return { status: 'OK', ticket: found.ticket };
}

async function postToAppsScript(body) {
  if (!ENV.sheetsApiUrl) {
    throw new Error('Falta configurar VITE_SHEETS_API_URL en .env');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch(ENV.sheetsApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Error del servidor (${res.status})`);
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Mucha gente girando ahora. Probá de nuevo en unos segundos.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function requestSpin(formData) {
  const payload = {
    action: 'spin',
    name: String(formData.name || '').trim(),
    dni: normalizeDni(formData.dni),
    email: normalizeEmail(formData.email),
    whatsapp: normalizeWhatsAppAR(formData.whatsapp),
    instagram: normalizeInstagram(formData.instagram),
    acceptsTerms: Boolean(formData.acceptsTerms),
    acceptsMarketing: Boolean(formData.acceptsMarketing),
    deviceId: getOrCreateDeviceId(),
    website: formData.website || '',
  };

  if (ENV.useMock) return mockSpin(payload);
  return postToAppsScript(payload);
}

export async function recoverTicket({ email, whatsappLast4 }) {
  const payload = {
    action: 'recover',
    email: normalizeEmail(email),
    whatsappLast4: String(whatsappLast4 || '').replace(/\D/g, '').slice(-4),
  };

  if (ENV.useMock) return mockRecover(payload);
  return postToAppsScript(payload);
}

export function saveLocalTicket(ticket) {
  const serialized = JSON.stringify(ticket);
  try {
    localStorage.setItem(LOCAL_TICKET_KEY, serialized);
  } catch {
    // ignore storage quota errors
  }
  try {
    sessionStorage.setItem(LOCAL_TICKET_KEY, serialized);
  } catch {
    // ignore sessionStorage errors
  }
}

function isValidSavedTicket(ticket) {
  return (
    Boolean(ticket) &&
    typeof ticket === 'object' &&
    typeof ticket.prizeId === 'string' &&
    ticket.prizeId.length > 0 &&
    typeof ticket.prizeTitle === 'string' &&
    typeof ticket.isWin === 'boolean'
  );
}

export function loadLocalTicket() {
  let ticket = null;
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_TICKET_KEY) || 'null');
    if (isValidSavedTicket(parsed)) ticket = parsed;
    else if (parsed !== null) localStorage.removeItem(LOCAL_TICKET_KEY);
  } catch {
    // ignore
  }
  if (!ticket) {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(LOCAL_TICKET_KEY) || 'null');
      if (isValidSavedTicket(parsed)) {
        ticket = parsed;
        localStorage.setItem(LOCAL_TICKET_KEY, JSON.stringify(ticket));
      } else if (parsed !== null) {
        sessionStorage.removeItem(LOCAL_TICKET_KEY);
      }
    } catch {
      // ignore
    }
  } else {
    try {
      if (!sessionStorage.getItem(LOCAL_TICKET_KEY)) {
        sessionStorage.setItem(LOCAL_TICKET_KEY, JSON.stringify(ticket));
      }
    } catch {
      // ignore
    }
  }
  return ticket;
}
