import { products as fallbackProducts } from "../data/products.js"

const SHEET_ID = "1sxIdpxw6x0I0Ja3PC6jA_NZsNB89UWxLqPzpP913AG4"
const PRODUCTS_GID = import.meta.env.VITE_PRODUCTS_GID || "0"
const ORDERS_ENDPOINT = import.meta.env.VITE_ORDERS_ENDPOINT || ""

function parseCsvLine(line) {
  const values = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    const nextChar = line[i + 1]

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"'
      i += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
      continue
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim())
      current = ""
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function parseCsv(csvText) {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0)
  if (!lines.length) return []

  const headers = parseCsvLine(lines[0]).map((header) =>
    header
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "_"),
  )
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line)
    return headers.reduce((acc, header, index) => {
      acc[header] = values[index] ?? ""
      return acc
    }, {})
  })
}

function getVariantImage(sheetRow) {
  const imageFromSheet =
    sheetRow.image ||
    sheetRow.image_url ||
    sheetRow.imageurl ||
    sheetRow.img ||
    sheetRow.photo ||
    sheetRow.picture

  return imageFromSheet || ""
}

function parseNumber(value) {
  if (value === undefined || value === null || value === "") return 0
  const normalized = String(value).replace(",", ".").replace(/[^\d.-]/g, "")
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

function getReductionDetails(sheetRow, price) {
  const reductionRaw =
    sheetRow.reduction || sheetRow.remise || sheetRow.discount || sheetRow.reduction_percent || ""
  const reductionValue = parseNumber(reductionRaw)

  if (!reductionValue || !price) {
    return { oldPrice: null, reductionLabel: "", sale: false }
  }

  // Reduction is always treated as a percentage.
  // Example: 20 or 20% means 20 percent off.
  if (reductionValue >= 100) {
    return { oldPrice: null, reductionLabel: "", sale: false }
  }

  const oldPrice = Math.round(price / (1 - reductionValue / 100))
  return {
    oldPrice: Number.isFinite(oldPrice) && oldPrice > price ? oldPrice : null,
    reductionLabel: `-${Math.round(reductionValue)}%`,
    sale: true,
  }
}

function groupRowsToProducts(rows) {
  const byProductId = new Map()

  rows.forEach((row, index) => {
    const productId = row.product_id || row.productid || `sheet-product-${index + 1}`
    const productName = row.product || `Product ${index + 1}`
    const size = row.taille || "One Size"
    const color = row.couleur || "Default"
    const quantity = Number(row.qt || 0)
    const price = parseNumber(row.price)
    const image = getVariantImage(row)
    const reduction = getReductionDetails(row, price)

    if (!byProductId.has(productId)) {
      byProductId.set(productId, {
        id: productId,
        name: productName,
        price: Number.isFinite(price) ? price : 0,
        oldPrice: reduction.oldPrice,
        reductionLabel: reduction.reductionLabel,
        category: productName,
        section: ["New Arrivals"],
        colors: [],
        sizes: [],
        description: "",
        image,
        hoverImage: row.hoverimage || row.hover_image || image,
        sale: reduction.sale,
        stock: 0,
        variants: [],
      })
    }

    const item = byProductId.get(productId)
    if (!item.colors.includes(color)) item.colors.push(color)
    if (!item.sizes.includes(size)) item.sizes.push(size)

    item.stock += Number.isFinite(quantity) ? quantity : 0
    item.price = item.price || (Number.isFinite(price) ? price : 0)
    item.variants.push({
      size,
      color,
      quantity: Number.isFinite(quantity) ? quantity : 0,
      price: Number.isFinite(price) ? price : item.price,
      oldPrice: reduction.oldPrice,
      reductionLabel: reduction.reductionLabel,
      image,
    })
  })

  return Array.from(byProductId.values()).map((product) => {
    const firstProvidedImage = product.variants.find((variant) => Boolean(variant.image))?.image || ""
    return {
      ...product,
      image: firstProvidedImage || product.image,
      hoverImage: firstProvidedImage || product.hoverImage,
    }
  })
}

export async function fetchProductsFromSheet() {
  const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${PRODUCTS_GID}`
  const altCsvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${PRODUCTS_GID}`

  async function fetchRows(url) {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Unable to read products sheet (${response.status}).`)
    }

    const csvText = await response.text()
    if (csvText.toLowerCase().includes("<!doctype html") || csvText.toLowerCase().includes("<html")) {
      throw new Error("Sheet is not publicly readable as CSV.")
    }

    return parseCsv(csvText)
  }

  try {
    const rows = await fetchRows(csvUrl)
    const sheetProducts = groupRowsToProducts(rows).filter((item) => item.name)
    if (!sheetProducts.length) {
      throw new Error("No product rows found in the sheet.")
    }
    return sheetProducts
  } catch (primaryError) {
    try {
      const rows = await fetchRows(altCsvUrl)
      const sheetProducts = groupRowsToProducts(rows).filter((item) => item.name)
      if (!sheetProducts.length) {
        throw new Error("No product rows found in the sheet.")
      }
      return sheetProducts
    } catch (secondaryError) {
      console.error("Google Sheet products fetch failed:", primaryError, secondaryError)
      throw new Error(
        "Could not read products from Google Sheet. Set sheet link access to Anyone with the link (Viewer), then refresh.",
      )
    }
  }
}

export async function submitOrderToSheet(orderPayload) {
  if (!ORDERS_ENDPOINT) {
    throw new Error("Orders endpoint is not configured. Set VITE_ORDERS_ENDPOINT in .env.")
  }

  // Apps Script web apps often block CORS preflight requests.
  // Sending a simple POST body (without custom headers) avoids OPTIONS preflight.
  const response = await fetch(ORDERS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(orderPayload),
  })

  if (!response.ok) {
    throw new Error("Failed to submit order to Google Sheet.")
  }
}
