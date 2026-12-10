# 01. Branding, Paleta de Colores y Tipografía (Guía "Cero IA")

Este documento define la identidad visual para recrear la **Ruleta OUTRO (New Year's Eve · 31.12 · La Cañada, Yerba Buena)** tomando como referencia directa el feed de Instagram oficial y elevando la interfaz para que se sienta editorial, nocturna y orgánica.

---

## 1. Filosofía Visual: Cómo evitar el "Look IA"

Muchas webs generadas por IA abusan de brillos neón exagerados (`box-shadow` gigantes), degradados arcoíris o dorados chillones planos. Para lograr un acabado **natural y de productora de eventos real**:

- **Atmósfera cinematográfica real:** En lugar de un fondo negro plano `#000000`, usar un fondo oscuro con **textura de grano fílmico sutil** (`noise` al 3–4% de opacidad) y una luz ambiental muy suave inspirada en el horizonte nocturno/amanecer de las placas de IG (azul medianoche profundo + un dejo cálido en el horizonte).
- **Dorado champán satinado, no amarillo chillón:** El dorado debe sentirse metálico y elegante, con sombras cálidas y contraste nítido en textos oscuros.
- **Bordes finos y precisos:** Usar líneas de `1px` con baja opacidad (`rgba(255,255,255,0.12)` o `rgba(232,199,123,0.28)`) en lugar de bordes gruesos brillantes.
- **Jerarquía tipográfica de cine:** El IG de OUTRO juega con títulos grandes y sólidos combinados con subtítulos finos en _cursiva_ y espaciado amplio (_tracking_).

---

## 2. Paleta de Colores (Tokens CSS)

Basada en la fusión entre la ruleta original y el feed de Instagram (`La Cañada · Yerba Buena`):

| Rol                        | Variable CSS       | Código HEX / RGBA | Uso principal                                        |
| :------------------------- | :----------------- | :---------------- | :--------------------------------------------------- |
| **Fondo Base**             | `--bg-night`       | `#07090F`         | Fondo principal de la app (azul-negro profundo)      |
| **Azul Medianoche (IG)**   | `--bg-sky`         | `#0F1B33`         | Gajos oscuros de la ruleta, profundidad de fondo     |
| **Superficie Modal**       | `--bg-surface`     | `#11141F`         | Bottom sheet del formulario y modales                |
| **Input Fondo**            | `--bg-input`       | `#0A0C12`         | Campos de texto del formulario                       |
| **Dorado Champán (Claro)** | `--gold-light`     | `#F3D899`         | Highlights, degradado superior de botones y ticket   |
| **Dorado Metálico (Base)** | `--gold-base`      | `#D4A143`         | Color principal de marca, detalles del reloj         |
| **Dorado Ámbar (Oscuro)**  | `--gold-deep`      | `#9E6E1F`         | Base de degradados, sombras cálidas                  |
| **Negro Carbón**           | `--void-dark`      | `#0B0D12`         | Gajos "GRACIAS" y texto sobre dorado                 |
| **Blanco Puro**            | `--text-primary`   | `#F8F9FA`         | Títulos principales, logo OUTRO                      |
| **Gris Niebla**            | `--text-secondary` | `#9CA3B2`         | Bajadas, labels y textos legales                     |
| **WhatsApp Accent**        | `--wa-green`       | `#25D366`         | Borde sutil del botón "Que gire mi grupo · WhatsApp" |

---

## 3. Sistema Tipográfico (Google Fonts)

En el Instagram de OUTRO se distinguen **tres voces tipográficas** muy claras. Estas son las equivalencias exactas y gratuitas para usar en React:

1. **Display / Títulos Principales y Logo (`OUTRO`, `RULETA OUTRO`, `TU AÑO NUEVO`):**
   - **Fuente:** `Montserrat` (pesos `800` ExtraBold y `900` Black) o `Syne` / `Plus Jakarta Sans` (`800`).
   - _Tip clave:_ En los títulos grandes usar `letter-spacing: -0.02em` y `line-height: 0.95` para un bloque compacto y potente.
2. **Subtítulos Cinematográficos (`NEW YEAR'S EVE`, `YA DISPONIBLE EN WEB`, `DISTINTAS PERSONALIDADES`):**
   - **Fuente:** `Montserrat` en peso `300` (Light) o `400` (Regular), en **Italic** (`font-style: italic`), mayúsculas y con `letter-spacing: 0.18em`.
   - Esto replica exactamente el estilo de póster de película del IG.
3. **Reloj / Números Romanos (`I` al `XI`):**
   - **Fuente:** `Cinzel` (`500` o `600`). Aporta el toque clásico de relojería sin recargar la pantalla.
4. **UI, Inputs y Códigos (`OUT-QYR5-D9`):**
   - **Textos de interfaz:** `Inter` o `Plus Jakarta Sans` (`400`, `500`, `600`).
   - **Código de ticket y contador regresivo:** `JetBrains Mono` o `Space Mono` (números tabulares `font-variant-numeric: tabular-nums` para que el reloj no "salte" al cambiar los segundos).

---

## 4. Logos y Sponsors (Footer / Credibilidad)

Según las placas oficiales del Instagram, el ecosistema del evento incluye:

- **Logo principal (Header):** `OUTRO` (Bold) + `NEW YEAR'S EVE` (Light/Italic debajo).
- **Ubicación:** `LA CAÑADA · Yerba Buena` (`31.12`).
- **Productoras / Sponsors (en blanco monocromático al 70% de opacidad en el footer o en el ticket/modo historia):**
  1. `@recorcholis (+30)`
  2. `Re Corcholis`
  3. `PANORAMA GROUP`
  4. `NOX CLUB`
  5. `EL DESORDEN`

_Recomendación:_ Pedir los archivos en `.SVG` (o PNG blanco transparente) para mantener nitidez perfecta en pantallas Retina.
