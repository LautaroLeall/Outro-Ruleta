# Outro-Ruleta

Ruleta interactiva **OUTRO · New Year's Eve (31.12 · La Cañada, Yerba Buena)** desarrollada en **React + Vite + Tailwind CSS** con backend serverless en **Google Apps Script + Google Sheets**.

## Estructura

- `src/` — Frontend SPA mobile-first (ruleta SVG con física `requestAnimationFrame`, Web Audio API, Drawers laterales, Ticket descargable y Modo Historia 9:16).
- `backend/` — `Code.gs` (API Apps Script con `LockService`, stock real, validación 4-way anti-dobles giros y `setupSpreadsheet()`) + `SETUP_SHEETS.md`.
- `public/logos/` — Favicon SVG.

## Desarrollo local

```bash
npm install
cp .env.example .env
npm run dev
```

## Variables de entorno (Vercel / `.env`)

| Variable                   | Descripción                                                        |
| :------------------------- | :----------------------------------------------------------------- |
| `VITE_USE_MOCK`            | `false` en producción (`true` para pruebas locales sin Sheets)     |
| `VITE_SHEETS_API_URL`      | URL `/exec` publicada en Google Apps Script                        |
| `VITE_WHATSAPP_PRODUCCION` | Número WhatsApp producción (`5493816436944`)                       |
| `VITE_INSTAGRAM_HANDLE`    | Usuario IG oficial sin `@`                                         |
| `VITE_INSTAGRAM_URL`       | URL oficial de Instagram de OUTRO                                  |
| `VITE_TICKETS_URL`         | URL de compra de entradas / info de la fiesta                      |
| `VITE_EVENT_EXPIRY`        | Fecha ISO de cierre (`2026-12-31T23:59:59-03:00`)                  |
| `VITE_SITE_URL`            | Opcional (vacío usa automáticamente el dominio real en producción) |
