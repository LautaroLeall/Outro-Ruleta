/**
 * OUTRO · New Year's Eve 31.12 — Backend Google Apps Script
 * Pestañas requeridas: Participantes | Stock | Config
 * CORS-safe: el frontend envía POST con Content-Type: text/plain;charset=utf-8
 */

const SHEET_PARTICIPANTES = "Participantes";
const SHEET_STOCK = "Stock";
const SHEET_CONFIG = "Config";

const DEFAULT_PRIZE_DESCRIPTIONS = {
  DESCUENTO_50: "Mitad de precio en tu entrada general presentando tu código.",
  ENTRADA_10K: "Precio promocional exclusivo para tu acceso a OUTRO · 31.12.",
  ENTRADAS_2X1: "Venís con quien quieras pagando una sola entrada.",
  GRACIAS:
    "Esta vez el reloj pasó de largo, pero te esperamos el 31.12 en La Cañada.",
  ENTRADA_FREE: "Acceso sin cargo para recibir el 2027 en La Cañada.",
  PULSERA_VIP: "Acceso al sector VIP durante toda la noche del 31.12.",
};

function doGet() {
  return jsonOut({ status: "OK", service: "OUTRO_NYE_RULETA" });
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const body = JSON.parse(raw);
    const action = String(body.action || "")
      .trim()
      .toLowerCase();

    if (action === "spin") return handleSpin(body);
    if (action === "recover") return handleRecover(body);

    return jsonOut({ status: "ERROR", message: "Acción inválida." });
  } catch (err) {
    return jsonOut({
      status: "ERROR",
      message: "No pudimos procesar tu solicitud. Intentá de nuevo.",
    });
  }
}

function handleSpin(body) {
  if (body.website && String(body.website).trim() !== "") {
    return jsonOut({ status: "ERROR", message: "Solicitud rechazada." });
  }

  const name = String(body.name || "")
    .trim()
    .replace(/\s+/g, " ");
  const nameKey = normalizeNameForMatch(name);
  const dni = normalizeDni(body.dni);
  const email = normalizeEmail(body.email);
  const emailKey = normalizeGmailForMatch(email);
  const whatsapp = normalizeWhatsAppAR(body.whatsapp);
  const waLast4 = whatsapp.slice(-4);
  const instagram = String(body.instagram || "")
    .trim()
    .replace(/^@+/, "");

  if (
    !isValidFullName(name) ||
    !/^\d{7,8}$/.test(dni) ||
    !isValidEmail(email) ||
    !/^549\d{10}$/.test(whatsapp)
  ) {
    return jsonOut({
      status: "ERROR",
      message: "Revisá tus datos antes de girar.",
    });
  }
  if (!body.acceptsTerms) {
    return jsonOut({
      status: "ERROR",
      message: "Debés aceptar las bases de la promoción.",
    });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(12000)) {
    return jsonOut({
      status: "ERROR",
      message: "Mucha gente girando ahora. Probá de nuevo en unos segundos.",
    });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const config = readConfig(ss);
    if (!config.promocionActiva) {
      return jsonOut({
        status: "PROMO_CLOSED",
        message: "La ruleta se encuentra pausada en este momento.",
      });
    }

    const partSheet = ss.getSheetByName(SHEET_PARTICIPANTES);
    const stockSheet = ss.getSheetByName(SHEET_STOCK);
    const partData = partSheet.getDataRange().getValues();
    const stockData = stockSheet.getDataRange().getValues();

    // Columnas Participantes:
    // 0:Timestamp 1:Codigo_Premio 2:Nombre_Apellido 3:Nombre_Normalizado 4:DNI
    // 5:Email 6:Email_Normalizado 7:WhatsApp 8:Instagram 9:Acepta_Bases
    // 10:Acepta_Marketing 11:Premio_ID 12:Premio_Nombre 13:Estado_Canje
    // 14:Device_ID 15:Fecha_Canje 16:Notas_Canje
    const existingCodes = {};
    for (let i = 1; i < partData.length; i++) {
      const row = partData[i];
      const rowCode = String(row[1] || "").trim();
      const rowNameKey =
        String(row[3] || "").trim() || normalizeNameForMatch(row[2]);
      const rowDni = normalizeDni(row[4]);
      const rowEmailKey =
        String(row[6] || "").trim() || normalizeGmailForMatch(row[5]);
      const rowWa = normalizeWhatsAppAR(row[7]);
      const rowLast4 = rowWa.slice(-4);

      if (rowCode) existingCodes[rowCode] = true;

      // Validación cruzada estricta (OR): Email_Normalizado | WhatsApp | DNI | (Nombre_Normalizado + últimos 4 WhatsApp)
      const isDuplicate =
        (rowEmailKey && rowEmailKey === emailKey) ||
        (rowWa && rowWa === whatsapp) ||
        (rowDni && rowDni === dni) ||
        (rowNameKey &&
          rowNameKey === nameKey &&
          waLast4.length === 4 &&
          rowLast4 === waLast4);

      if (isDuplicate) {
        return jsonOut({
          status: "ALREADY_PLAYED",
          ticket: buildTicketFromRow(row, stockData),
        });
      }
    }

    // Filter active prizes with remaining stock > 0 and weight > 0
    const available = [];
    for (let i = 1; i < stockData.length; i++) {
      const r = stockData[i];
      const prizeId = String(r[0] || "").trim();
      const visibleName = String(r[1] || "").trim();
      const description =
        String(r[2] || "").trim() || DEFAULT_PRIZE_DESCRIPTIONS[prizeId] || "";
      const weight = Number(r[3]) || 0;
      const total = Number(r[4]) || 0;
      const delivered = Number(r[5]) || 0;
      const active = toBool(r[6]);

      if (prizeId && active && weight > 0 && delivered < total) {
        available.push({
          rowNumber: i + 1,
          prizeId,
          visibleName,
          description,
          weight,
          delivered,
        });
      }
    }

    if (available.length === 0) {
      return jsonOut({
        status: "PROMO_CLOSED",
        message: "Se agotó el stock de premios de esta tanda.",
      });
    }

    const chosen = weightedPick(available);
    const isWin = chosen.prizeId !== "GRACIAS";
    const code = isWin ? generateUniqueCode(existingCodes) : "";

    stockSheet.getRange(chosen.rowNumber, 6).setValue(chosen.delivered + 1);

    const now = new Date();
    partSheet.appendRow([
      now,
      code,
      sanitizeCell(name),
      sanitizeCell(nameKey),
      "'" + dni,
      sanitizeCell(email),
      sanitizeCell(emailKey),
      "'" + whatsapp,
      sanitizeCell(instagram),
      true,
      Boolean(body.acceptsMarketing),
      chosen.prizeId,
      sanitizeCell(chosen.visibleName),
      isWin ? "PENDIENTE" : "SIN_PREMIO",
      sanitizeCell(String(body.deviceId || "")),
      "",
      "",
    ]);

    SpreadsheetApp.flush();

    return jsonOut({
      status: "OK",
      ticket: {
        code: isWin ? code : null,
        prizeId: chosen.prizeId,
        prizeTitle: chosen.visibleName,
        prizeDescription: chosen.description,
        isWin,
        name,
        createdAt: now.toISOString(),
      },
    });
  } finally {
    lock.releaseLock();
  }
}

function handleRecover(body) {
  const emailKey = normalizeGmailForMatch(body.email);
  const last4 = String(body.whatsappLast4 || "")
    .replace(/\D/g, "")
    .slice(-4);

  if (!emailKey || last4.length !== 4) {
    return jsonOut({
      status: "NOT_FOUND",
      message: "Ingresá tu mail y los últimos 4 dígitos de tu WhatsApp.",
    });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const partData = ss
    .getSheetByName(SHEET_PARTICIPANTES)
    .getDataRange()
    .getValues();
  const stockData = ss.getSheetByName(SHEET_STOCK).getDataRange().getValues();

  for (let i = 1; i < partData.length; i++) {
    const row = partData[i];
    const rowEmailKey =
      String(row[6] || "").trim() || normalizeGmailForMatch(row[5]);
    const rowWa = normalizeWhatsAppAR(row[7]);

    if (rowEmailKey === emailKey && rowWa.slice(-4) === last4) {
      return jsonOut({
        status: "OK",
        ticket: buildTicketFromRow(row, stockData),
      });
    }
  }

  return jsonOut({
    status: "NOT_FOUND",
    message:
      "No encontramos un giro con ese mail y esos últimos 4 dígitos de WhatsApp.",
  });
}

function buildTicketFromRow(row, stockData) {
  const prizeId = String(row[11] || "").trim();
  const isWin = prizeId !== "GRACIAS";
  let description = DEFAULT_PRIZE_DESCRIPTIONS[prizeId] || "";

  for (let i = 1; i < stockData.length; i++) {
    if (String(stockData[i][0] || "").trim() === prizeId) {
      description = String(stockData[i][2] || "").trim() || description;
      break;
    }
  }

  return {
    code: isWin ? String(row[1] || "").trim() : null,
    prizeId,
    prizeTitle: String(row[12] || "").trim(),
    prizeDescription: description,
    isWin,
    name: String(row[2] || "").trim(),
  };
}

function readConfig(ss) {
  const sheet = ss.getSheetByName(SHEET_CONFIG);
  const rows = sheet ? sheet.getDataRange().getValues() : [];
  const map = {};
  for (let i = 1; i < rows.length; i++) {
    const k = String(rows[i][0] || "").trim();
    if (k) map[k] = rows[i][1];
  }
  return {
    promocionActiva:
      map.Promocion_Activa === undefined ? true : toBool(map.Promocion_Activa),
  };
}

function weightedPick(items) {
  const totalWeight = items.reduce(function (acc, item) {
    return acc + item.weight;
  }, 0);
  let r = Math.random() * totalWeight;
  for (let i = 0; i < items.length; i++) {
    r -= items[i].weight;
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function generateUniqueCode(existingMap) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 30; attempt++) {
    let p1 = "";
    let p2 = "";
    for (let i = 0; i < 4; i++)
      p1 += chars.charAt(Math.floor(Math.random() * chars.length));
    for (let j = 0; j < 2; j++)
      p2 += chars.charAt(Math.floor(Math.random() * chars.length));
    const code = "OUT-" + p1 + "-" + p2;
    if (!existingMap[code]) return code;
  }
  return "OUT-" + String(Date.now()).slice(-6);
}

function normalizeEmail(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase();
}

function normalizeGmailForMatch(raw) {
  const email = normalizeEmail(raw);
  const at = email.indexOf("@");
  if (at === -1) return email;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return local.split("+")[0].replace(/\./g, "") + "@gmail.com";
  }
  return email;
}

function normalizeNameForMatch(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function normalizeDni(raw) {
  return String(raw || "")
    .replace(/\D/g, "")
    .slice(0, 8);
}

function normalizeWhatsAppAR(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.indexOf("00") === 0) d = d.slice(2);
  if (d.indexOf("54") === 0) d = d.slice(2);
  if (d.indexOf("9") === 0 && d.length >= 11) d = d.slice(1);
  if (d.indexOf("0") === 0) d = d.slice(1);

  if (d.length === 12) {
    if (d.indexOf("11") === 0 && d.slice(2, 4) === "15") {
      d = "11" + d.slice(4);
    } else if (d.slice(3, 5) === "15") {
      d = d.slice(0, 3) + d.slice(5);
    } else if (d.slice(4, 6) === "15") {
      d = d.slice(0, 4) + d.slice(6);
    }
  }

  if (d.length === 10) return "549" + d;
  if (d.length >= 10 && d.length <= 13) return "549" + d.slice(-10);
  return d;
}

function isValidFullName(name) {
  if (/\d/.test(name)) return false;
  const parts = name.split(" ").filter(function (p) {
    return p.length >= 2;
  });
  return parts.length >= 2;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function sanitizeCell(val) {
  const s = String(val || "");
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function toBool(v) {
  if (typeof v === "boolean") return v;
  return (
    String(v || "")
      .trim()
      .toUpperCase() === "TRUE"
  );
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/**
 * Ejecutar UNA SOLA VEZ desde el editor de Apps Script:
 * Crea y estiliza las 4 pestañas (Dashboard, Participantes, Stock, Config) con estética OUTRO.
 */
function setupSpreadsheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const BG_HEADER = "#0B0D12";
  const TXT_GOLD = "#E8C26E";
  const BG_SUB = "#141926";

  const getOrCreate = function (name) {
    return ss.getSheetByName(name) || ss.insertSheet(name);
  };

  // 1) PARTICIPANTES
  const part = getOrCreate(SHEET_PARTICIPANTES);
  const partHeaders = [
    "Timestamp",
    "Codigo_Premio",
    "Nombre_Apellido",
    "Nombre_Normalizado",
    "DNI",
    "Email",
    "Email_Normalizado",
    "WhatsApp",
    "Instagram",
    "Acepta_Bases",
    "Acepta_Marketing",
    "Premio_ID",
    "Premio_Nombre",
    "Estado",
    "Device_ID",
    "Fecha_Canje",
    "Notas_Canje",
  ];

  part.getRange(1, 1, 1, partHeaders.length).setValues([partHeaders]);
  part.setFrozenRows(1);
  part
    .getRange(1, 1, 1, partHeaders.length)
    .setBackground(BG_HEADER)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold")
    .setVerticalAlignment("middle")
    .setHorizontalAlignment("center");
  part.setRowHeight(1, 34);

  if (part.getFilter()) part.getFilter().remove();
  part
    .getRange(1, 1, Math.max(part.getLastRow(), 2), partHeaders.length)
    .createFilter();

  const estadoRange = part.getRange("N2:N2000");
  const estadoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(
      ["PENDIENTE", "CANJEADO", "SIN_PREMIO", "ANULADO"],
      true,
    )
    .setAllowInvalid(false)
    .build();
  estadoRange.setDataValidation(estadoRule);

  part.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("CANJEADO")
      .setBackground("#DCFCE7")
      .setFontColor("#166534")
      .setBold(true)
      .setRanges([estadoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("PENDIENTE")
      .setBackground("#FEF3C7")
      .setFontColor("#92400E")
      .setBold(true)
      .setRanges([estadoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("SIN_PREMIO")
      .setBackground("#E5E7EB")
      .setFontColor("#374151")
      .setRanges([estadoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("ANULADO")
      .setBackground("#FEE2E2")
      .setFontColor("#991B1B")
      .setBold(true)
      .setRanges([estadoRange])
      .build(),
  ]);

  part.getBandings().forEach(function (b) {
    b.remove();
  });
  part
    .getRange(1, 1, 200, partHeaders.length)
    .applyRowBanding()
    .setHeaderRowColor(BG_HEADER)
    .setFirstRowColor("#FFFFFF")
    .setSecondRowColor("#F5F6FA");

  const partWidths = [
    155, 130, 190, 175, 105, 210, 195, 140, 130, 100, 115, 130, 185, 125, 150,
    130, 200,
  ];
  partWidths.forEach(function (w, idx) {
    part.setColumnWidth(idx + 1, w);
  });

  // 2) STOCK
  const stock = getOrCreate(SHEET_STOCK);
  const stockHeaders = [
    "Premio_ID",
    "Nombre_Visible",
    "Descripcion",
    "Peso_Probabilidad",
    "Stock_Total",
    "Stock_Entregado",
    "Activo",
    "Stock_Restante",
  ];

  stock.getRange(1, 1, 1, stockHeaders.length).setValues([stockHeaders]);
  stock.setFrozenRows(1);
  stock
    .getRange(1, 1, 1, stockHeaders.length)
    .setBackground(BG_HEADER)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold")
    .setVerticalAlignment("middle")
    .setHorizontalAlignment("center");
  stock.setRowHeight(1, 34);

  if (stock.getLastRow() <= 1) {
    const initialStock = [
      [
        "DESCUENTO_50",
        "50% OFF EN TU ENTRADA",
        "Mitad de precio en tu entrada general presentando tu código.",
        30,
        80,
        0,
        true,
        "=MAX(0, E2-F2)",
      ],
      [
        "ENTRADA_10K",
        "ENTRADA A $10.000",
        "Precio promocional exclusivo para tu acceso a OUTRO · 31.12.",
        25,
        60,
        0,
        true,
        "=MAX(0, E3-F3)",
      ],
      [
        "ENTRADAS_2X1",
        "ENTRADAS 2X1",
        "Venís con quien quieras pagando una sola entrada.",
        20,
        70,
        0,
        true,
        "=MAX(0, E4-F4)",
      ],
      [
        "GRACIAS",
        "GRACIAS POR PARTICIPAR",
        "Esta vez el reloj pasó de largo, pero te esperamos el 31.12 en La Cañada.",
        20,
        9999,
        0,
        true,
        "=MAX(0, E5-F5)",
      ],
      [
        "ENTRADA_FREE",
        "¡ENTRADA FREE!",
        "Acceso sin cargo para recibir el 2027 en La Cañada.",
        3,
        10,
        0,
        true,
        "=MAX(0, E6-F6)",
      ],
      [
        "PULSERA_VIP",
        "¡PULSERA VIP!",
        "Acceso al sector VIP durante toda la noche del 31.12.",
        2,
        20,
        0,
        true,
        "=MAX(0, E7-F7)",
      ],
    ];
    stock
      .getRange(2, 1, initialStock.length, stockHeaders.length)
      .setValues(initialStock);
  }

  const activoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["TRUE", "FALSE"], true)
    .build();
  stock.getRange("G2:G20").setDataValidation(activoRule);

  const restanteRange = stock.getRange("H2:H20");
  stock.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberLessThanOrEqualTo(0)
      .setBackground("#FEE2E2")
      .setFontColor("#991B1B")
      .setBold(true)
      .setRanges([restanteRange])
      .build(),
  ]);

  stock.getBandings().forEach(function (b) {
    b.remove();
  });
  stock
    .getRange(1, 1, 7, stockHeaders.length)
    .applyRowBanding()
    .setHeaderRowColor(BG_HEADER)
    .setFirstRowColor("#FFFFFF")
    .setSecondRowColor("#F5F6FA");

  [140, 200, 340, 140, 110, 130, 90, 130].forEach(function (w, idx) {
    stock.setColumnWidth(idx + 1, w);
  });

  // 3) CONFIG
  const cfg = getOrCreate(SHEET_CONFIG);
  cfg.getRange("A1:B1").setValues([["Clave", "Valor"]]);
  cfg.setFrozenRows(1);
  cfg
    .getRange("A1:B1")
    .setBackground(BG_HEADER)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold")
    .setVerticalAlignment("middle");
  cfg.setRowHeight(1, 34);

  if (cfg.getLastRow() <= 1) {
    cfg.getRange("A2:B5").setValues([
      ["Promocion_Activa", true],
      ["WhatsApp_Produccion", "'5493816436944"],
      ["Fecha_Evento", "31/12/2026"],
      ["Fecha_Vencimiento", "2026-12-31T23:59:59-03:00"],
    ]);
  }
  cfg.getRange("B2").setDataValidation(activoRule);
  cfg.setColumnWidth(1, 210);
  cfg.setColumnWidth(2, 260);

  // 4) DASHBOARD (Primera pestaña)
  const dash = getOrCreate("Dashboard");
  dash.clear();
  dash.setHiddenGridlines(true);

  dash.getRange("A1:F1").merge();
  dash
    .getRange("A1")
    .setValue("OUTRO · NEW YEAR'S EVE 31.12 — PANEL EN VIVO")
    .setBackground(BG_HEADER)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold")
    .setFontSize(14)
    .setVerticalAlignment("middle")
    .setHorizontalAlignment("center");
  dash.setRowHeight(1, 46);

  // KPI summary block
  dash.getRange("A3:B3").setValues([["MÉTRICA GENERAL", "CANTIDAD"]]);
  dash
    .getRange("A3:B3")
    .setBackground(BG_SUB)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold");

  const kpis = [
    ["Total de giros", "=COUNTA(Participantes!A2:A)"],
    [
      "Premios entregados (ganadores)",
      '=COUNTA(Participantes!A2:A)-COUNTIF(Participantes!L2:L,"GRACIAS")',
    ],
    ["Premios canjeados", '=COUNTIF(Participantes!N2:N,"CANJEADO")'],
    ["Pendientes de canje", '=COUNTIF(Participantes!N2:N,"PENDIENTE")'],
    ["Sin premio (GRACIAS)", '=COUNTIF(Participantes!N2:N,"SIN_PREMIO")'],
  ];
  dash.getRange(4, 1, kpis.length, 2).setValues(kpis);
  dash.getRange("A4:A8").setFontWeight("bold").setBackground("#F8F9FC");
  dash
    .getRange("B4:B8")
    .setHorizontalAlignment("center")
    .setFontWeight("bold")
    .setFontSize(12)
    .setBackground("#FFFFFF");
  dash
    .getRange("A3:B8")
    .setBorder(
      true,
      true,
      true,
      true,
      true,
      true,
      "#D1D5DB",
      SpreadsheetApp.BorderStyle.SOLID,
    );

  // Stock summary table
  dash
    .getRange("A10:F10")
    .setValues([
      [
        "PREMIO",
        "PROB. (%)",
        "STOCK TOTAL",
        "ENTREGADOS",
        "RESTANTE",
        "ACTIVO",
      ],
    ]);
  dash
    .getRange("A10:F10")
    .setBackground(BG_HEADER)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold")
    .setHorizontalAlignment("center");
  dash.setRowHeight(10, 32);

  const stockRows = [];
  for (let r = 2; r <= 7; r++) {
    stockRows.push([
      "=Stock!B" + r,
      "=Stock!D" + r,
      "=Stock!E" + r,
      "=Stock!F" + r,
      "=Stock!H" + r,
      "=Stock!G" + r,
    ]);
  }
  dash.getRange(11, 1, stockRows.length, 6).setValues(stockRows);
  dash
    .getRange("A17:F17")
    .setValues([
      [
        "TOTAL",
        "=SUM(B11:B16)",
        "=SUM(C11:C16)",
        "=SUM(D11:D16)",
        "=SUM(E11:E16)",
        "",
      ],
    ]);
  dash
    .getRange("A17:F17")
    .setBackground(BG_SUB)
    .setFontColor(TXT_GOLD)
    .setFontWeight("bold");
  dash.getRange("B11:F17").setHorizontalAlignment("center");
  dash
    .getRange("A10:F17")
    .setBorder(
      true,
      true,
      true,
      true,
      true,
      true,
      "#D1D5DB",
      SpreadsheetApp.BorderStyle.SOLID,
    );

  dash.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberLessThanOrEqualTo(0)
      .setBackground("#FEE2E2")
      .setFontColor("#991B1B")
      .setBold(true)
      .setRanges([dash.getRange("E11:E16")])
      .build(),
  ]);

  [240, 110, 120, 120, 120, 95].forEach(function (w, idx) {
    dash.setColumnWidth(idx + 1, w);
  });

  // Order tabs: Dashboard, Participantes, Stock, Config
  ss.setActiveSheet(dash);
  ss.moveActiveSheet(1);
  ss.setActiveSheet(part);
  ss.moveActiveSheet(2);
  ss.setActiveSheet(stock);
  ss.moveActiveSheet(3);
  ss.setActiveSheet(cfg);
  ss.moveActiveSheet(4);

  // Remove default empty Sheet1 / Hoja 1 if unused
  ["Sheet1", "Hoja 1"].forEach(function (defaultName) {
    const s = ss.getSheetByName(defaultName);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 4) {
      ss.deleteSheet(s);
    }
  });

  ss.setActiveSheet(dash);
  SpreadsheetApp.flush();
}
