const instagramHandle = (import.meta.env.VITE_INSTAGRAM_HANDLE || 'outro.nye').replace(/^@/, '');
const rawSiteUrl = (import.meta.env.VITE_SITE_URL || '').trim();

export const ENV = {
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
  sheetsApiUrl: (import.meta.env.VITE_SHEETS_API_URL || '').trim(),
  whatsappProduccion: (import.meta.env.VITE_WHATSAPP_PRODUCCION || '5493816436944').replace(/\D/g, ''),
  instagramHandle,
  instagramUrl:
    (import.meta.env.VITE_INSTAGRAM_URL || '').trim() ||
    `https://www.instagram.com/${instagramHandle}/`,
  ticketsUrl:
    (import.meta.env.VITE_TICKETS_URL || '').trim() || 'https://centralticket.net/OUTRO',
  ruletaUrl: (import.meta.env.VITE_RULETA_URL || '/ruleta').trim(),
  eventExpiry: import.meta.env.VITE_EVENT_EXPIRY || '2027-01-01T00:00:00-03:00',
  siteUrl: rawSiteUrl || (typeof window !== 'undefined' ? window.location.origin : ''),
};
