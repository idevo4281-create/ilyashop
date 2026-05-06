import { useState } from "react"
import { Link } from "react-router-dom"
import { submitOrderToSheet } from "../services/googleSheet.js"
import { useCart } from "../store/CartContext.jsx"
import { useI18n } from "../store/I18nContext.jsx"
import { formatMAD } from "../utils/format.js"

function CartPage() {
  const { t } = useI18n()
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState("")

  const handleCheckout = async () => {
    setCheckoutMessage("")
    setIsSubmitting(true)

    const customerName = window.prompt(`${t("name")}:`)
    if (!customerName) {
      setIsSubmitting(false)
      return
    }

    const customerPhone = window.prompt(`${t("phone")}:`)
    if (!customerPhone) {
      setIsSubmitting(false)
      return
    }

    const customerAddress = window.prompt(`${t("address")}:`)
    if (!customerAddress) {
      setIsSubmitting(false)
      return
    }

    try {
      await submitOrderToSheet({
        createdAt: new Date().toISOString(),
        customer: {
          name: customerName,
          phone: customerPhone,
          address: customerAddress,
        },
        total: cartTotal,
        items: cartItems.map((item) => ({
          productId: item.id,
          productName: item.name,
          size: item.selectedSize,
          color: item.selectedColor,
          quantity: item.quantity,
          unitPrice: item.price,
          lineTotal: item.price * item.quantity,
        })),
      })
      clearCart()
      setCheckoutMessage(t("supportMessage"))
    } catch (error) {
      setCheckoutMessage(error instanceof Error ? error.message : t("orderFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="brand-heading mb-8 text-4xl">{t("yourCart")}</h1>

      {!cartItems.length ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <p className="mb-4 text-stone-600">{t("cartEmpty")}</p>
          <Link to="/" className="rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white">
            {t("continueShopping")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-4">
            {cartItems.map((item) => (
              <article
                key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row"
              >
                <img src={item.image} alt={item.name} className="h-36 w-full rounded-xl object-cover sm:w-28" />
                <div className="flex-1">
                  <h2 className="text-lg font-medium text-stone-900">{item.name}</h2>
                  <p className="text-sm text-stone-500">
                    {t("size")} {item.selectedSize} - {t("color")} {item.selectedColor}
                  </p>
                  <p className="mt-2 text-sm font-semibold">{formatMAD(item.price)}</p>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)
                      }
                      className="rounded-full border border-stone-300 px-3 py-1 text-sm"
                    >
                      -
                    </button>
                    <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)
                      }
                      className="rounded-full border border-stone-300 px-3 py-1 text-sm"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id, item.selectedSize, item.selectedColor)}
                      className="ml-3 text-sm text-rose-500 hover:text-rose-600"
                    >
                      {t("remove")}
                    </button>
                  </div>
                </div>
                <p className="text-sm font-semibold text-stone-800">
                  {formatMAD(item.price * item.quantity)}
                </p>
              </article>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6">
            <h3 className="mb-4 text-lg font-semibold text-stone-900">{t("orderSummary")}</h3>
            <div className="mb-4 flex items-center justify-between text-sm text-stone-600">
              <span>{t("subtotal")}</span>
              <span>{formatMAD(cartTotal)}</span>
            </div>
            <div className="mb-6 flex items-center justify-between text-sm text-stone-600">
              <span>{t("shipping")}</span>
              <span>{t("free")}</span>
            </div>
            <div className="mb-6 flex items-center justify-between border-t border-stone-200 pt-4 font-semibold text-stone-900">
              <span>{t("total")}</span>
              <span>{formatMAD(cartTotal)}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="w-full rounded-full bg-stone-900 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? t("sending") : t("checkout")}
            </button>
            {checkoutMessage ? <p className="mt-3 text-xs text-stone-600">{checkoutMessage}</p> : null}
          </aside>
        </div>
      )}
    </div>
  )
}

export default CartPage
