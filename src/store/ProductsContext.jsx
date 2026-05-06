import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { products as fallbackProducts, sectionNames as fallbackSections } from "../data/products.js"
import { fetchProductsFromSheet } from "../services/googleSheet.js"

const ProductsContext = createContext(null)

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    let cancelled = false

    async function loadProducts() {
      setIsLoading(true)
      setLoadError("")

      try {
        const remoteProducts = await fetchProductsFromSheet()
        if (!cancelled) {
          setProducts(remoteProducts)
        }
      } catch (error) {
        if (!cancelled) {
          setProducts(fallbackProducts)
          setLoadError(error instanceof Error ? error.message : "Unable to load products.")
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()
    return () => {
      cancelled = true
    }
  }, [])

  const categories = useMemo(() => {
    const unique = new Set(products.map((item) => item.category).filter(Boolean))
    return ["All", ...unique]
  }, [products])

  const sectionNames = useMemo(() => {
    const fromProducts = new Set()
    products.forEach((item) => {
      item.section?.forEach((section) => fromProducts.add(section))
      if (item.sale) fromProducts.add("Sale")
    })
    return fromProducts.size ? Array.from(fromProducts) : fallbackSections
  }, [products])

  const value = {
    products,
    categories,
    sectionNames,
    isLoading,
    loadError,
  }

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

export const useProducts = () => useContext(ProductsContext)
