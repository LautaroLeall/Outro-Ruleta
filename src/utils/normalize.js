export function normalizeEmail(raw = '') {
  return String(raw).trim().toLowerCase();
}

export function normalizeGmailForMatch(raw = '') {
  const email = normalizeEmail(raw);
  const at = email.indexOf('@');
  if (at === -1) return email;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const cleanLocal = local.split('+')[0].replace(/\./g, '');
    return `${cleanLocal}@gmail.com`;
  }
  return email;
}

export function normalizeNameForMatch(raw = '') {
  return String(raw)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function normalizeDni(raw = '') {
  return String(raw).replace(/\D/g, '').slice(0, 8);
}

export function isValidDni(raw = '') {
  return /^\d{7,8}$/.test(normalizeDni(raw));
}

export function normalizeWhatsAppAR(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('54')) digits = digits.slice(2);
  if (digits.startsWith('9') && digits.length >= 11) digits = digits.slice(1);
  if (digits.startsWith('0')) digits = digits.slice(1);

  if (digits.length === 12) {
    if (digits.startsWith('11') && digits.slice(2, 4) === '15') {
      digits = `11${digits.slice(4)}`;
    } else if (digits.slice(3, 5) === '15') {
      digits = `${digits.slice(0, 3)}${digits.slice(5)}`;
    } else if (digits.slice(4, 6) === '15') {
      digits = `${digits.slice(0, 4)}${digits.slice(6)}`;
    }
  }

  if (digits.length === 10) return `549${digits}`;
  if (digits.length >= 10 && digits.length <= 13) return `549${digits.slice(-10)}`;
  return digits;
}

export function isValidWhatsAppAR(raw = '') {
  const normalized = normalizeWhatsAppAR(raw);
  return /^549\d{10}$/.test(normalized);
}

export function isValidFullName(raw = '') {
  const clean = String(raw).trim().replace(/\s+/g, ' ');
  if (/\d/.test(clean)) return false;
  const parts = clean.split(' ').filter((p) => p.length >= 2);
  return parts.length >= 2;
}

export function isValidEmail(raw = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(raw));
}

export function normalizeInstagram(raw = '') {
  return String(raw).trim().replace(/^@+/, '').replace(/\s+/g, '');
}

export function getOrCreateDeviceId() {
  const key = 'outro_nye_device_id';
  try {
    let id = localStorage.getItem(key);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return 'unknown';
  }
}
