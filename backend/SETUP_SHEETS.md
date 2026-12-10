# Setup Google Sheets + Apps Script (OUTRO Ruleta)

Crear una planilla en Google Drive (`OUTRO_NYE_RULETA_DB`) con **3 pestañas exactas**:

## 1. Pestaña `Participantes` (Fila 1 — Headers exactos, columnas A–Q)

| A           | B               | C                 | D                    | E     | F       | G                   | H          | I           | J              | K                  | L           | M               | N              | O           | P             | Q             |
| :---------- | :-------------- | :---------------- | :------------------- | :---- | :------ | :------------------ | :--------- | :---------- | :------------- | :----------------- | :---------- | :-------------- | :------------- | :---------- | :------------ | :------------ |
| `Timestamp` | `Codigo_Premio` | `Nombre_Apellido` | `Nombre_Normalizado` | `DNI` | `Email` | `Email_Normalizado` | `WhatsApp` | `Instagram` | `Acepta_Bases` | `Acepta_Marketing` | `Premio_ID` | `Premio_Nombre` | `Estado_Canje` | `Device_ID` | `Fecha_Canje` | `Notas_Canje` |

## 2. Pestaña `Stock` (Headers + valores iniciales)

| Premio_ID      | Nombre_Visible           | Descripcion                                                                 | Peso_Probabilidad | Stock_Total | Stock_Entregado | Activo |
| :------------- | :----------------------- | :-------------------------------------------------------------------------- | :---------------: | :---------: | :-------------: | :----: |
| `DESCUENTO_50` | `50% OFF EN TU ENTRADA`  | `Mitad de precio en tu entrada general presentando tu código.`              |       `30`        |    `80`     |       `0`       | `TRUE` |
| `ENTRADA_10K`  | `ENTRADA A $10.000`      | `Precio promocional exclusivo para tu acceso a OUTRO · 31.12.`              |       `25`        |    `60`     |       `0`       | `TRUE` |
| `ENTRADAS_2X1` | `ENTRADAS 2X1`           | `Venís con quien quieras pagando una sola entrada.`                         |       `20`        |    `70`     |       `0`       | `TRUE` |
| `GRACIAS`      | `GRACIAS POR PARTICIPAR` | `Esta vez el reloj pasó de largo, pero te esperamos el 31.12 en La Cañada.` |       `20`        |   `9999`    |       `0`       | `TRUE` |
| `ENTRADA_FREE` | `¡ENTRADA FREE!`         | `Acceso sin cargo para recibir el 2027 en La Cañada.`                       |        `3`        |    `10`     |       `0`       | `TRUE` |
| `PULSERA_VIP`  | `¡PULSERA VIP!`          | `Acceso al sector VIP durante toda la noche del 31.12.`                     |        `2`        |    `20`     |       `0`       | `TRUE` |

_(Ajustá `Stock_Total` según el cupo real. El script siempre filtra `Activo = TRUE` y `Stock_Entregado < Stock_Total`.)_

## 3. Pestaña `Config`

| Clave                 | Valor                       |
| :-------------------- | :-------------------------- |
| `Promocion_Activa`    | `TRUE`                      |
| `Fecha_Vencimiento`   | `2026-12-31T23:59:59-03:00` |
| `WhatsApp_Produccion` | `5493816436944`             |

## 4. Setup automático y Deploy como Web App

1. Creá una planilla nueva en Google Drive (`OUTRO_NYE_RULETA_DB`) y andá a **Extensiones → Apps Script**.
2. Pegá todo el contenido de `backend/Code.gs` y guardá.
3. En el menú superior elegí la función **`setupSpreadsheet`** y hacé clic en **Ejecutar** (una sola vez): crea y estiliza automáticamente `Dashboard`, `Participantes`, `Stock` y `Config`.
4. Click en **Implementar → Nueva implementación → Tipo: Aplicación web**.
   - **Ejecutar como:** `Yo`
   - **Quién tiene acceso:** `Cualquier persona`
5. Copiá la URL terminada en `/exec` y cargala en `.env` (y en Vercel):
   ```env
   VITE_USE_MOCK=false
   VITE_SHEETS_API_URL=https://script.google.com/macros/s/TU_ID/exec
   ```
