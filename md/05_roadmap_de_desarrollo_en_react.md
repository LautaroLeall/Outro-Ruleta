# 05. Roadmap de Desarrollo desde Cero (React + JSX)

Plan paso a paso para construir, probar y lanzar la **Ruleta OUTRO** en producción.

---

## Fase 1: Setup del Proyecto

1. Crear proyecto con Vite + React (JavaScript/JSX):
   ```bash
   npm create vite@latest ruleta-outro -- --template react
   ```
2. Instalar dependencias recomendadas (ligeras y enfocadas en calidad visual):
   - `tailwindcss` (maquetación rápida y precisa)
   - `framer-motion` (transiciones orgánicas para el bottom sheet y el ticket)
   - `lucide-react` (íconos limpios: volumen, cerrar, copiar, check)
   - `html-to-image` (para el botón `GUARDAR MI TICKET` y `MODO HISTORIA`)
   - `canvas-confetti` (celebración sobria en dorado/blanco)
3. Configurar Google Fonts (`Montserrat`, `Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`) y las variables CSS de `01_BRANDING_Y_ESTILO.md`.

---

## Fase 2: Componente Ruleta-Reloj (`RouletteWheel.jsx`)

1. Construir la ruleta en **SVG puro** (garantiza bordes filosos en cualquier celular, a diferencia de imágenes borrosas).
2. Separar en 3 capas:
   - **Capa 1 (Fija):** Aro exterior de relojería con números romanos (`I`–`XI`) y destellos sutiles.
   - **Capa 2 (Giratoria):** Los 12 gajos con sus degradados, textos orientados y topes metálicos.
   - **Capa 3 (Fija arriba):** Botón central `GIRAR` y puntero dorado con animación de rebote.
3. Integrar `useSound.js` para sincronizar el sonido de _tick_ con el paso de cada gajo.

---

## Fase 3: Formularios, Ticket y Modo Historia

1. Maquetar `LeadModal.jsx` (Bottom Sheet) con validaciones en tiempo real y mensajes de error claros.
2. Maquetar `TicketCard.jsx` con diseño de entrada troquelada, botón `COPIAR` y `useCountdown.js`.
3. Implementar `GUARDAR MI TICKET` (exportación a PNG) y `MODO HISTORIA` (overlay vertical 9:16 con el branding de OUTRO y sponsors).
4. Conectar los links dinámicos de WhatsApp (`ESCRIBILE A LA PRODUCCIÓN` y `QUE GIRE MI GRUPO`).

---

## Fase 4: Backend en Google Sheets (Apps Script)

1. Crear la planilla en Google Drive con las 3 pestañas (`Participantes`, `Stock_Premios`, `Config`).
2. Escribir el script en _Extensiones > Apps Script_ con `doPost(e)`, `LockService`, validación de duplicados y control de stock.
3. Publicar como **Aplicación Web** (_Ejecutar como: Yo_ | _Quién tiene acceso: Cualquier persona_).
4. Conectar la URL del Web App en `src/services/sheetsApi.js` mediante variable de entorno (`VITE_SHEETS_API_URL`).

---

## Fase 5: QA y Lanzamiento

- [ ] Probar en navegador interno de **Instagram** (iOS y Android), verificando que el audio, el scroll y la descarga del ticket funcionen correctamente.
- [ ] Probar doble intento con mismo mail y distinto WhatsApp (debe bloquear y mostrar el premio anterior).
- [ ] Probar doble intento en modo incógnito con mismo WhatsApp (debe bloquear desde Sheets).
- [ ] Verificar que al agotarse el stock de `ENTRADA FREE`, nunca vuelva a salir.
- [ ] Desplegar en **Vercel** o **Netlify** con dominio personalizado y meta tags Open Graph (imagen y título para cuando lo compartan por WhatsApp).
