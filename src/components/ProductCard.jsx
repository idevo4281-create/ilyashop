import { Link } from "react-router-dom"
import { useI18n } from "../store/I18nContext.jsx"
import { formatMAD } from "../utils/format.js"

function ProductCard({ product }) {
  const { t } = useI18n()

  return (
    <article className="group rounded-2xl border border-stone-200 bg-white p-3 shadow-sm transition hover:shadow-md">
      <Link to={`/product/${product.id}`} className="relative block overflow-hidden rounded-xl">
        {(product.reductionLabel || product.sale) && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-rose-500 px-2 py-1 text-xs font-semibold text-white">
            {product.reductionLabel || "Sale"}
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          className="h-80 w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <img
          src={product.hoverImage}
          alt={`${product.name} alternative view`}
          className="absolute inset-0 h-80 w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
        />
      </Link>

      <div className="space-y-3 px-1 py-4">
        <Link to={`/product/${product.id}`} className="block text-base font-medium text-stone-900 hover:text-stone-600">
          {product.name}
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-stone-900">{formatMAD(product.price)}</span>
          {product.oldPrice && (
            <span className="text-xs text-stone-400 line-through">{formatMAD(product.oldPrice)}</span>
          )}
          {product.reductionLabel ? (
            <span className="text-xs font-medium text-rose-600">{product.reductionLabel}</span>
          ) : null}
        </div>
        <Link
          to={`/product/${product.id}`}
          className="block w-full rounded-full border border-stone-900 py-2 text-center text-sm font-medium text-stone-900 transition hover:bg-stone-900 hover:text-white"
        >
          {t("buyNow")}
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
