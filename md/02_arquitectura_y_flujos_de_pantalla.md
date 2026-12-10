# 02. Arquitectura React y Flujos de Usuario

La aplicación es una **Single Page Application (SPA) Mobile-First** (pensada principalmente para tráfico desde historias de Instagram en celular, con contenedor centrado `max-width: 440px` en escritorio).

---

## 1. Pantallas y Estados de la App

El flujo completo consta de **5 vistas/estados principales**:

### Vista A: Landing & Ruleta (`HomeView`)

- **Header:** Logo `OUTRO` a la izquierda + botón circular de audio (`Mute/Unmute`) a la derecha.
- **Hero:**
  - Eyebrow: `NEW YEAR'S EVE · 31.12 · LA CAÑADA`
  - Título: `TU AÑO NUEVO EMPIEZA ANTES`
  - Bajada: `Girá el reloj de las 12 y llevate tu premio.`
- **Ruleta Reloj:** Componente interactivo central con botón `GIRAR`.
- **Acciones:**
  - Botón principal dorado: `GIRAR LA RULETA`
  - Link secundario: `Ya giré: ver mi premio`
- **Footer:** Texto legal + link a modal de `Bases y condiciones` + tira discreta de logos de sponsors.

### Vista B: Formulario Pre-Giro (`LeadModal` — Bottom Sheet)

Se abre al tocar `GIRAR` o `GIRAR LA RULETA` (si el usuario aún no participó).

- **Estilo:** Panel deslizable desde abajo (_bottom sheet_) con manija superior, botón `X` de cierre y fondo desenfocado (`backdrop-filter: blur(8px)`).
- **Título:** `COMPLETÁ TUS DATOS PARA SOLTARLA` (`PARA SOLTARLA` en dorado).
- **Subtítulo:** `Un giro por persona. Si ganás, el premio queda a tu nombre.`
- **Campos:**
  1. `NOMBRE Y APELLIDO (como en tu DNI)` — Obligatorio.
  2. `MAIL` — Obligatorio (validación de formato).
  3. `WHATSAPP (con característica, ej. 381 515 1234)` — Obligatorio (normalizado a solo dígitos).
  4. `INSTAGRAM (opcional)` — Prefijo `@` fijo en el input.
- **Checkboxes:**
  1. `[Obligatorio]` Soy mayor de 18 y acepto las **bases de la promoción**.
  2. `[Opcional]` Avisame de descuentos y preventas de OUTRO por mail y WhatsApp.
- **CTA:** Botón `SOLTAR LA RULETA` (muestra estado de carga _Validando..._ mientras consulta a Google Sheets).

### Vista C: Giro Activo (`SpinningState`)

- Al validar los datos y recibir el premio asignado desde el backend (Google Apps Script), el modal se cierra suavemente y la ruleta comienza a girar con física realista hasta frenar en el gajo exacto.

### Vista D: Ticket de Premio (`TicketView`)

Se muestra al terminar el giro o al recuperar el premio mediante `Ya giré: ver mi premio`.

- **Aviso superior (si ya había girado):** `Ya habías girado: este es tu premio.`
- **Tarjeta estilo Ticket físico (dorada con muescas laterales y línea punteada):**
  - Cabecera: `OUTRO · NEW YEAR'S EVE` | `31.12 · LA CAÑADA`
  - Premio en grande: ej. `¡ENTRADA FREE!` + descripción corta.
  - Línea divisoria troquelada.
  - `A NOMBRE DE`: Nombre y apellido del participante.
  - `TU CÓDIGO`: ej. `OUT-QYR5-D9` + botón oscuro `COPIAR` (con feedback visual `¡COPIADO!`).
  - `VENCE EN`: Cuenta regresiva en tiempo real hasta el `31/12` (ej. `22 días 07:57:38`).
  - Nota aclaratoria: _"La producción te escribe por WhatsApp para coordinar tu premio. Si querés adelantarte, tocá el botón: le llega tu código. Es personal: vale solo para vos y te pueden pedir el DNI."_
- **Botones de acción debajo del ticket:**
  1. `ESCRIBILE A LA PRODUCCIÓN` (abre `https://wa.me/549381XXXXXXX?text=...` con el código y nombre precargados).
  2. `GUARDAR MI TICKET` (descarga una imagen PNG del ticket usando `html-to-image` o `html2canvas`).
  3. `QUE GIRE MI GRUPO · WHATSAPP` (botón negro con borde verde WhatsApp que abre `wa.me/?text=...` invitando amigos a la web).
  4. Dos botones en fila: `MODO HISTORIA` (genera vista 9:16 lista para screenshot/compartir en IG Stories) y `CONOCÉ LA FIESTA` (link al Instagram oficial o landing de entradas).

### Vista E: Modal de Recuperación (`RecoverModal`)

Se abre desde `Ya giré: ver mi premio`. Pide **Mail** o **WhatsApp**, consulta a Google Sheets y, si existe un registro, reconstruye exactamente el mismo `TicketView`.

---

## 2. Estructura de Carpetas Sugerida (React + Vite)

```text
src/
├── assets/
│   ├── sounds/
│   │   ├── tick.mp3          # Sonido mecánico suave al pasar cada pin
│   │   ├── win.mp3           # Acorde elegante al ganar
│   │   └── lose.mp3          # Sonido sutil para "GRACIAS"
│   └── logos/                # SVGs de OUTRO y sponsors
├── components/
│   ├── Header.jsx
│   ├── RouletteWheel.jsx     # Reloj + SVG/Canvas giratorio + Puntero animado
│   ├── LeadModal.jsx         # Bottom sheet con validaciones
│   ├── RecoverModal.jsx      # Recuperar premio por mail/WhatsApp
│   ├── TicketCard.jsx        # Ticket dorado + contador + botón copiar
│   ├── StoryModeModal.jsx    # Formato 9:16 para subir a IG Stories
│   └── LegalModal.jsx        # Bases y condiciones
├── hooks/
│   ├── useSound.js           # Control de Web Audio API / mute
│   ├── useCountdown.js       # Cuenta regresiva al 31/12
│   └── useRoulette.js        # Lógica de ángulos y estado del giro
├── services/
│   └── sheetsApi.js          # Comunicación con Google Apps Script
├── config/
│   └── prizes.js             # Definición de los 12 gajos, colores y textos
├── App.jsx
└── index.css                 # Tokens de color, fuentes y textura noise
```
