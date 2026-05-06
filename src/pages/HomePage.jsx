import { useMemo } from "react"
import Hero from "../components/Hero.jsx"
import ProductGrid from "../components/ProductGrid.jsx"
import { useI18n } from "../store/I18nContext.jsx"
import { useProducts } from "../store/ProductsContext.jsx"
import { useSearch } from "../store/SearchContext.jsx"

function HomePage() {
  const { t, lang } = useI18n()
  const { searchTerm } = useSearch()
  const { products, sectionNames, isLoading, loadError } = useProducts()

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })
  }, [products, searchTerm])

  const sectionAnchors = {
    "Summer Collection": "collections",
    "New Arrivals": "new-arrivals",
    "Best Sellers": "best-sellers",
    Sale: "sale",
  }
  const sectionLabels = {
    "Summer Collection": { en: "Summer Collection", fr: "Collection Ete", ar: "مجموعة الصيف" },
    "New Arrivals": { en: "New Arrivals", fr: "Nouveautes", ar: "وصل حديثا" },
    "Best Sellers": { en: "Best Sellers", fr: "Meilleures ventes", ar: "الاكثر مبيعا" },
  }

  return (
    <div>
      <Hero />

      {isLoading ? <p className="mb-6 text-sm text-stone-500">{t("loadingProducts")}</p> : null}
      {loadError ? <p className="mb-6 text-sm text-rose-600">{loadError}</p> : null}

      {sectionNames.filter((section) => section !== "Sale").map((section) => {
        const anchorId = sectionAnchors[section]
        const sectionProducts = filteredProducts.filter((product) =>
          section === "Sale" ? product.sale : product.section.includes(section),
        )

        if (!sectionProducts.length) {
          return null
        }

        return (
          <section key={section} id={anchorId} className="mb-14 scroll-mt-28">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="brand-heading text-3xl">{sectionLabels[section]?.[lang] || section}</h2>
             
            </div>
            <ProductGrid products={sectionProducts} />
          </section>
        )
      })}
    </div>
  )
}

export default HomePage
