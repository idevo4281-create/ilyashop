function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheetName = "commandes"
    let sheet = ss.getSheetByName(sheetName)
    const requiredHeaders = ["product", "quantity", "couleur", "adress", "phone", "taille", "image", "createdAt"]
    const nameHeader = "name"

    if (!sheet) {
      sheet = ss.insertSheet(sheetName)
    }

    const lastColumn = Math.max(sheet.getLastColumn(), 1)
    const currentHeaders = sheet.getRange(1, 1, 1, lastColumn).getValues()[0].map((value) => String(value || "").trim())

    if (currentHeaders.every((header) => !header)) {
      const initialHeaders = [...requiredHeaders, nameHeader]
      sheet.getRange(1, 1, 1, initialHeaders.length).setValues([initialHeaders])
    } else {
      // Ensure all required columns exist somewhere in row 1 (append missing).
      requiredHeaders.forEach((header) => {
        if (!currentHeaders.includes(header)) {
          currentHeaders.push(header)
        }
      })

      // Keep "name" strictly at the end.
      const headersWithoutName = currentHeaders.filter((header) => header && header !== nameHeader)
      const normalizedHeaders = [...headersWithoutName, nameHeader]
      sheet.getRange(1, 1, 1, normalizedHeaders.length).setValues([normalizedHeaders])
    }

    const finalLastColumn = Math.max(sheet.getLastColumn(), 1)
    const headers = sheet
      .getRange(1, 1, 1, finalLastColumn)
      .getValues()[0]
      .map((value) => String(value || "").trim())

    const headerIndex = headers.reduce((acc, header, index) => {
      if (header) acc[header] = index
      return acc
    }, {})

    const data = JSON.parse(e.postData.contents || "{}")
    const createdAt = data.createdAt || new Date().toISOString()
    const customer = data.customer || {}
    const items = Array.isArray(data.items) ? data.items : []

    if (!items.length) {
      return jsonResponse({
        ok: false,
        message: "No items in order payload.",
      })
    }

    const rows = items.map((item) => {
      const row = Array(headers.length).fill("")
      if (headerIndex.product !== undefined) row[headerIndex.product] = item.productName || ""
      if (headerIndex.quantity !== undefined) row[headerIndex.quantity] = Number(item.quantity || 0)
      if (headerIndex.couleur !== undefined) row[headerIndex.couleur] = item.couleur || item.color || ""
      if (headerIndex.adress !== undefined) row[headerIndex.adress] = customer.address || ""
      if (headerIndex.phone !== undefined) row[headerIndex.phone] = customer.phone || ""
      if (headerIndex.taille !== undefined) row[headerIndex.taille] = item.taille || item.size || ""
      if (headerIndex.image !== undefined) row[headerIndex.image] = item.image || ""
      if (headerIndex.createdAt !== undefined) row[headerIndex.createdAt] = createdAt
      if (headerIndex.name !== undefined) row[headerIndex.name] = customer.name || ""
      return row
    })

    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows)

    return jsonResponse({
      ok: true,
      message: "Order saved to commandes.",
      rowsWritten: rows.length,
    })
  } catch (err) {
    return jsonResponse({
      ok: false,
      message: err.message || "Unknown server error",
    })
  }
}

function doGet() {
  return jsonResponse({ ok: true, message: "Orders endpoint is live." })
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  )
}
