import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import ProductGrid from "../components/ProductGrid.jsx"
import { submitOrderToSheet } from "../services/googleSheet.js"
import { useI18n } from "../store/I18nContext.jsx"
import { useProducts } from "../store/ProductsContext.jsx"
import { formatMAD } from "../utils/format.js"

function ProductDetailPage() {
  const { t } = useI18n()
  const { id } = useParams()
  const { products } = useProducts()
  const product =
    products.find((item) => String(item.id) === String(id)) ||
    products.find((item) => item.id === Number(id)) ||
    products[0]
  const safeProduct = product || {
    id: 0,
    category: "",
    colors: [],
    image: "",
    sizes: [],
  }
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState(safeProduct.sizes?.[0])
  const [selectedColor, setSelectedColor] = useState(safeProduct.colors?.[0])
  const [mainImage, setMainImage] = useState(safeProduct.image)
  const [thumbStartIndex, setThumbStartIndex] = useState(0)
  const [showBuyForm, setShowBuyForm] = useState(false)
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [customerAddress, setCustomerAddress] = useState("")
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false)
  const [orderMessage, setOrderMessage] = useState("")
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [orderStatus, setOrderStatus] = useState("idle")

  useEffect(() => {
    setQuantity(1)
    setSelectedSize(safeProduct.sizes?.[0])
    setSelectedColor(safeProduct.colors?.[0])
    setMainImage(safeProduct.image)
    setThumbStartIndex(0)
  }, [safeProduct.colors, safeProduct.id, safeProduct.image, safeProduct.sizes])

  const relatedProducts = useMemo(
    () =>
      products
        .filter((item) => item.category === safeProduct.category && item.id !== safeProduct.id)
        .slice(0, 4),
    [products, safeProduct.category, safeProduct.id],
  )

  const selectedVariant = useMemo(
    () =>
      product?.variants?.find(
        (variant) => variant.size === selectedSize && variant.color === selectedColor,
      ) ||
      product?.variants?.find((variant) => variant.size === selectedSize) ||
      product?.variants?.find((variant) => variant.color === selectedColor),
    [product, selectedColor, selectedSize],
  )

  const selectedColorVariant = useMemo(
    () => product?.variants?.find((variant) => variant.color === selectedColor),
    [product, selectedColor],
  )

  const galleryImages = useMemo(() => {
    const images = []

    if (product?.image) images.push(product.image)
    if (product?.hoverImage) images.push(product.hoverImage)

    product?.variants?.forEach((variant) => {
      if (variant.image) {
        images.push(variant.image)
      }
    })

    return [...new Set(images)]
  }, [product])

  const imageToColorMap = useMemo(() => {
    const map = new Map()
    product?.variants?.forEach((variant) => {
      if (variant.image && variant.color && !map.has(variant.image)) {
        map.set(variant.image, variant.color)
      }
    })
    return map
  }, [product])

  const maxVisibleThumbs = 5
  const canGoPrevThumbs = thumbStartIndex > 0
  const canGoNextThumbs = thumbStartIndex + maxVisibleThumbs < galleryImages.length
  const visibleThumbs = galleryImages.slice(thumbStartIndex, thumbStartIndex + maxVisibleThumbs)

  useEffect(() => {
    if (selectedColorVariant?.image) {
      setMainImage(selectedColorVariant.image)
    }
  }, [selectedColorVariant])

  if (!product) {
    return <p className="text-sm text-stone-500">{t("productLoading")}</p>
  }

  const selectedUnitPrice = selectedVariant?.price || product.price
  const selectedOldPrice = selectedVariant?.oldPrice || product.oldPrice
  const selectedReductionLabel = selectedVariant?.reductionLabel || product.reductionLabel
  const selectedImage = selectedColorVariant?.image || selectedVariant?.image || mainImage || product.image

  const handleBuySubmit = async (event) => {
    event.preventDefault()
    setOrderMessage("")

    if (!customerName || !customerPhone || !customerAddress) {
      setOrderMessage(t("fillNamePhoneAddress"))
      return
    }

    setIsSubmittingOrder(true)
    setShowOrderModal(true)
    setOrderStatus("loading")
    setOrderMessage(t("sendingOrder"))

    try {
      await submitOrderToSheet({
        createdAt: new Date().toISOString(),
        customer: {
          name: customerName,
          phone: customerPhone,
          address: customerAddress,
        },
        total: selectedUnitPrice * quantity,
        items: [
          {
            productId: product.id,
            productName: product.name,
            taille: selectedSize || product.sizes?.[0] || "",
            couleur: selectedColor || product.colors?.[0] || "",
            size: selectedSize || product.sizes?.[0] || "",
            color: selectedColor || product.colors?.[0] || "",
            quantity,
            unitPrice: selectedUnitPrice,
            lineTotal: selectedUnitPrice * quantity,
            image: selectedImage,
          },
        ],
      })
      setOrderStatus("success")
      setOrderMessage(t("supportMessage"))
      setShowBuyForm(false)
      setCustomerName("")
      setCustomerPhone("")
      setCustomerAddress("")
    } catch (error) {
      setOrderStatus("error")
      setOrderMessage(error instanceof Error ? error.message : t("requestFailed"))
    } finally {
      setIsSubmittingOrder(false)
    }
  }

  return (
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <img src={mainImage} alt={product.name} className="h-[520px] w-full rounded-2xl object-cover" />
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setThumbStartIndex((prev) => Math.max(0, prev - 1))}
              disabled={!canGoPrevThumbs}
              className="rounded-full border border-stone-300 p-2 text-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={t("previousImages")}
            >
              <ChevronLeft size={16} />
            </button>

            <div className="flex gap-3">
              {visibleThumbs.map((image) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => {
                    setMainImage(image)
                    const colorForImage = imageToColorMap.get(image)
                    if (colorForImage) {
                      setSelectedColor(colorForImage)
                    }
                  }}
                  className="shrink-0"
                >
                  <img
                    src={image}
                    alt={`${product.name} gallery`}
                    className={`h-20 w-20 rounded-lg object-cover ${
                      mainImage === image ? "ring-2 ring-stone-700" : "opacity-85"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setThumbStartIndex((prev) =>
                  Math.min(galleryImages.length - maxVisibleThumbs, prev + 1),
                )
              }
              disabled={!canGoNextThumbs}
              className="rounded-full border border-stone-300 p-2 text-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={t("nextImages")}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <h1 className="brand-heading mb-2 text-4xl">{product.name}</h1>
          <div className="mb-5 flex items-center gap-2">
            <p className="text-xl font-medium text-stone-800">{formatMAD(selectedUnitPrice)}</p>
            {selectedOldPrice ? (
              <span className="text-sm text-stone-400 line-through">{formatMAD(selectedOldPrice)}</span>
            ) : null}
            {selectedReductionLabel ? (
              <span className="text-sm font-semibold text-rose-600">{selectedReductionLabel}</span>
            ) : null}
          </div>
          <p className="mb-6 text-stone-600">{product.description}</p>

          <div className="mb-5">
            <p className="mb-2 text-sm font-medium text-stone-700">{t("size")}</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes?.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    selectedSize === size
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-300 text-stone-700"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <p className="mb-2 text-sm font-medium text-stone-700">{t("color")}</p>
            <div className="flex flex-wrap gap-2">
              {product.colors?.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    selectedColor === color
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-300 text-stone-700"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="rounded-full border border-stone-300 p-2"
            >
              <Minus size={16} />
            </button>
            <span className="min-w-10 text-center font-medium">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="rounded-full border border-stone-300 p-2"
            >
              <Plus size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowBuyForm(true)}
            className="w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
          >
            {t("buy")}
          </button>

          {showBuyForm ? (
            <form onSubmit={handleBuySubmit} className="mt-5 space-y-3 rounded-xl border border-stone-200 p-4">
              <p className="text-sm font-medium text-stone-800">{t("orderDetails")}</p>
              <div className="flex items-center gap-3 rounded-lg bg-stone-50 p-2">
                <img src={selectedImage} alt={product.name} className="h-14 w-14 rounded-md object-cover" />
                <div className="text-xs text-stone-600">
                  <p>{t("sizeFr")}: {selectedSize || "-"}</p>
                  <p>{t("colorFr")}: {selectedColor || "-"}</p>
                  <p>{t("quantityFr")}: {quantity}</p>
                </div>
              </div>
              <input
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder={t("name")}
                className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-500"
              />
              <input
                type="text"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder={t("phone")}
                className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-500"
              />
              <textarea
                value={customerAddress}
                onChange={(event) => setCustomerAddress(event.target.value)}
                placeholder={t("address")}
                rows={3}
                className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-500"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowBuyForm(false)}
                  className="w-1/2 rounded-full border border-stone-300 py-2 text-sm"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="w-1/2 rounded-full bg-stone-900 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmittingOrder ? t("sending") : t("confirmOrder")}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </section>

      <section>
        <h2 className="brand-heading mb-6 text-3xl">{t("relatedProducts")}</h2>
        <ProductGrid products={relatedProducts} />
      </section>

      {showOrderModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-center">
              {orderStatus === "loading" ? (
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-stone-700" />
              ) : (
                <div className="h-10 w-10 rounded-full bg-stone-100 text-center text-2xl leading-10 text-stone-700">
                  {orderStatus === "success" ? "✓" : "!"}
                </div>
              )}
            </div>
            <p className="mb-4 text-center text-sm text-stone-700">{orderMessage}</p>
            {orderStatus !== "loading" ? (
              <button
                type="button"
                onClick={() => {
                  setShowOrderModal(false)
                  setOrderMessage("")
                }}
                className="w-full rounded-full bg-stone-900 py-2 text-sm font-medium text-white"
              >
                {t("ok")}
              </button>
            ) : (
              <p className="text-center text-xs text-stone-500">{t("pleaseWait")}</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default ProductDetailPage
