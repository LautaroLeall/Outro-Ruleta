# 04. Integración con Google Sheets / Drive y Validaciones

Para guardar todos los datos en **Google Drive (Google Sheets)** sin pagar servidores ni bases de datos externas, la solución más confiable es usar **Google Apps Script** publicado como **Web App (API REST)**.

---

## 1. Estructura del Archivo en Google Sheets

Crear una planilla en Google Drive llamada `OUTRO_NYE_RULETA_DB` con **3 pestañas**:

### Pestaña 1: `Participantes`

Guarda cada giro confirmado. Columnas:

1. `Timestamp` (Fecha y hora exacta)
2. `Codigo_Premio` (ej. `OUT-QYR5-D9`)
3. `Nombre_Apellido`
4. `Email` (guardado en minúsculas y sin espacios)
5. `WhatsApp` (solo números, normalizado)
6. `Instagram`
7. `Acepta_Bases` (`TRUE`)
8. `Acepta_Marketing` (`TRUE` / `FALSE`)
9. `Premio_ID` (ej. `ENTRADA_FREE`)
10. `Premio_Nombre` (ej. `¡ENTRADA FREE!`)
11. `Estado_Canje` (`PENDIENTE` / `CANJEADO` — para uso de la producción)
12. `Device_ID` (identificador opcional de navegador)

### Pestaña 2: `Stock_Premios`

Controla qué puede salir y con qué probabilidad. Columnas:

1. `Premio_ID` (`ENTRADA_FREE`, `PULSERA_VIP`, `DESCUENTO_50`, `ENTRADAS_2X1`, `ENTRADA_10K`, `GRACIAS`)
2. `Nombre_Visible`
3. `Descripcion`
4. `Peso_Probabilidad` (ej. `5`, `10`, `25`, `25`, `20`, `15`)
5. `Stock_Total` (ej. `10` para Entrada Free, `9999` para Gracias)
6. `Stock_Entregado` (se incrementa automáticamente en `+1` con cada ganador)
7. `Activo` (`TRUE` / `FALSE`)

### Pestaña 3: `Config`

Parámetros globales:

- `Fecha_Vencimiento`: `2026-12-31T23:59:59-03:00`
- `WhatsApp_Produccion`: `549381XXXXXXX`
- `Promocion_Activa`: `TRUE`

---

## 2. Sistema de Validaciones (1 Giro por Persona)

Para evitar que una persona gire varias veces, se implementan **3 capas de validación**:

### Capa 1: Validación en Frontend (React)

- **Nombre y Apellido:** Mínimo 2 palabras (nombre + apellido), sin números.
- **Email:** Regex estándar + `.trim().toLowerCase()`.
- **WhatsApp:** Eliminar espacios, guiones, `+54`, `9`, `0` inicial y `15` si corresponde, validando mínimo 10 dígitos.
- **Checkbox Mayor de 18:** Obligatorio para habilitar el botón `SOLTAR LA RULETA`.
- **LocalStorage:** Al girar, guardar `{ codigo, premio, nombre, email, whatsapp }` en `localStorage.setItem('outro_nye_ticket', ...)`. Si el usuario recarga la página, se muestra directo el botón/vista de su premio.

### Capa 2: Validación Estricta en Backend (Google Apps Script)

El `localStorage` se puede borrar en modo incógnito, por eso **la verdad absoluta vive en Google Sheets**:

1. Al recibir `POST /spin`, el script usa `LockService.getScriptLock()` (bloqueo de concurrencia) para evitar que dos personas que giran en el mismo milisegundo se lleven el último premio de stock.
2. Busca en la pestaña `Participantes` si ya existe el mismo **Email** O el mismo **WhatsApp**.
3. **Si ya existe:**
   - **NO** permite un nuevo giro.
   - Devuelve `{ status: "ALREADY_PLAYED", ticket: { ...datosDelPremioAnterior } }`.
   - React muestra automáticamente la pantalla `TicketView` con el cartel superior: _"Ya habías girado: este es tu premio."_
4. **Si es nuevo:**
   - Filtra en `Stock_Premios` solo los premios con `Activo === TRUE` y `Stock_Entregado < Stock_Total`.
   - Sortea un premio usando los `Peso_Probabilidad`.
   - Genera un código único (`OUT-XXXX-XX`) verificando que no exista.
   - Suma `+1` en `Stock_Entregado`.
   - Guarda la fila en `Participantes`.
   - Libera el `Lock` y devuelve el resultado a React.

### Capa 3: Recuperación de Premio (`Ya giré: ver mi premio`)

- Endpoint `POST /recover` recibiendo `email` o `whatsapp`.
- Busca en `Participantes` y devuelve el ticket correspondiente para que el usuario nunca pierda su código si cambió de celular.
