# 03. Premios, Lógica de Giro y Animaciones Naturales

---

## 1. Configuración de los 12 Segmentos (30° cada uno)

La ruleta tiene **12 gajos** (6 premios repetidos en posiciones opuestas para mantener simetría visual). En sentido horario partiendo desde las 12:00:

| Índice     | Posición Reloj | Premio                | Tipo de Gajo | Color Fondo     | Color Texto     |
| :--------- | :------------- | :-------------------- | :----------- | :-------------- | :-------------- |
| `0` y `6`  | 12–1 y 6–7     | **ENTRADA A $10.000** | Especial     | Azul Medianoche | Dorado + Blanco |
| `1` y `7`  | 1–2 y 7–8      | **ENTRADA FREE**      | Top Prize    | Dorado Metálico | Negro Carbón    |
| `2` y `8`  | 2–3 y 8–9      | **DESCUENTO 50%**     | Descuento    | Azul Medianoche | Dorado + Blanco |
| `3` y `9`  | 3–4 y 9–10     | **GRACIAS**           | Sin premio   | Negro Carbón    | Gris Niebla     |
| `4` y `10` | 4–5 y 10–11    | **PULSERA VIP**       | Top Prize    | Dorado Metálico | Negro Carbón    |
| `5` y `11` | 5–6 y 11–12    | **ENTRADAS 2x1**      | Promo        | Azul Medianoche | Dorado + Blanco |

> **Regla de oro (Seguridad):** El premio ganador **nunca** se decide en el navegador con `Math.random()`. Lo decide el servidor (Google Apps Script) revisando el **stock real disponible** y las probabilidades configuradas en la planilla. React solo recibe el `prizeId` y calcula el ángulo exacto para frenar ahí.

---

## 2. Matemática del Ángulo de Frenado

- Cada segmento mide `30°` (`360 / 12`).
- El puntero está fijo arriba (`0°` o `270°` según sistema de coordenadas).
- Si el servidor devuelve `prizeId = "ENTRADA_FREE"` (índices `1` o `7`), elegimos uno de los dos índices al azar.
- Para que el frenado se vea natural y no caiga siempre exactamente en el milímetro central, sumamos un **offset aleatorio seguro** dentro del gajo (entre `-9°` y `+9°`, evitando caer justo sobre la línea divisoria).
- Sumamos entre **6 y 8 vueltas completas** (`360 * 7`) para generar suspenso.

```javascript
// Fórmula orientativa en JS
const segmentAngle = 30;
const targetCenter = targetIndex * segmentAngle + segmentAngle / 2;
const randomOffset = Math.random() * 18 - 9; // ±9 grados dentro del gajo
const extraSpins = 360 * 7;
const finalRotation = extraSpins + (360 - targetCenter) + randomOffset;
```

---

## 3. Animaciones "Cero IA" (Física Orgánica)

Para que la ruleta se sienta como un objeto físico real y no como una animación CSS barata:

1. **Curva de desaceleración realista:**
   - Usar una curva `cubic-bezier(0.12, 0.85, 0.18, 1)` con duración de **5.5 a 6.5 segundos**. Arranca con fuerza y desacelera muy lentamente en los últimos 2 segundos (generando tensión real cuando casi pasa de gajo).
2. **Rebote mecánico del Puntero (Pin superior):**
   - En lugar de dejar el puntero dorado quieto, usar `requestAnimationFrame` durante el giro para detectar cada vez que un separador (cada `30°`) cruza las 12:00.
   - En ese instante exacto:
     - Rotar el puntero `-18deg` y dejarlo volver a `0deg` con resorte (_spring_).
     - Disparar el sonido `tick.mp3` (si el audio está activo). A medida que la ruleta frena, los _ticks_ se espacian de forma 100% real.
3. **Microinteracciones sutiles:**
   - **Entrada de pantalla:** Fade-in suave escalonado (_stagger_) de `120ms` entre header, título y ruleta.
   - **Botón central `GIRAR`:** Al presionar, ligero hundimiento (`scale: 0.96`).
   - **Revelación del Ticket:** Al frenar la ruleta, esperar `600ms` (para que el usuario lea dónde cayó), iluminar brevemente el gajo ganador y recién ahí hacer la transición suave hacia `TicketView`.
   - **Confeti sobrio (solo si gana):** Si se usa `canvas-confetti`, usar únicamente partículas doradas (`#F3D899`, `#D4A143`) y blancas en poca cantidad y caída lenta (estilo fiesta elegante, no lluvia multicolor infantil).
