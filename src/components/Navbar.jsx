import { Search, ShoppingBag } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useCart } from "../store/CartContext.jsx"
import { useI18n } from "../store/I18nContext.jsx"
import { useSearch } from "../store/SearchContext.jsx"

function Navbar() {
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const { lang, setLang, t } = useI18n()
  const { searchTerm, setSearchTerm } = useSearch()
  const [showSearch, setShowSearch] = useState(false)
  const [showLangMenu, setShowLangMenu] = useState(false)
  const languageFlags = {
    ar: "https://flagcdn.com/w40/ma.png",
    en: "https://flagcdn.com/w40/us.png",
    fr: "https://flagcdn.com/w40/fr.png",
  }
  const navLinks = [
    { label: t("navHome"), to: "/" },
    { label: t("navContact"), to: "/#contact" },
  ]

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const query = params.get("search") || ""
    if (query) {
      setSearchTerm(query)
    }
  }, [setSearchTerm])

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/?search=${encodeURIComponent(searchTerm.trim())}`)
    setShowSearch(false)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:flex-nowrap lg:gap-6 lg:px-8">
        <div className="flex basis-full justify-center gap-6 text-xs uppercase tracking-[0.4em] text-stone-600 lg:basis-auto lg:justify-start lg:text-[11px]">
          {navLinks.map((link) =>
            link.to.startsWith("/#") ? (
              <a key={link.label} href={link.to} className="transition hover:text-stone-900">
                {link.label}
              </a>
            ) : (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `transition hover:text-stone-900 ${isActive ? "text-stone-900" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ),
          )}
        </div>

        <Link
          to="/"
          className="brand-heading order-first basis-full text-center text-3xl tracking-[0.45em] lg:order-none lg:basis-auto"
        >
          ILYASHOP
        </Link>

        <div className="flex basis-full items-center justify-center gap-3 lg:basis-auto lg:justify-end">
          <div className="hidden lg:flex">
            <form onSubmit={submitSearch} className="flex items-center rounded-full border border-stone-300 px-3 py-1">
              <Search size={16} className="text-stone-500" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={t("searchPlaceholder")}
                className="ml-2 w-44 bg-transparent text-xs outline-none placeholder:text-stone-400"
              />
            </form>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLangMenu((prev) => !prev)}
              className="rounded-full px-2 py-1"
              aria-label="Language switcher"
            >
              <img src={languageFlags[lang]} alt={lang} className="h-4 w-6 rounded-[2px] object-cover" />
            </button>
            {showLangMenu ? (
              <div className="absolute right-0 mt-2 w-12 rounded-lg border border-stone-200 bg-white p-1 shadow-md">
                {["ar", "en", "fr"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code)
                      setShowLangMenu(false)
                    }}
                    className="mb-1 block w-full rounded p-1 last:mb-0 hover:bg-stone-100"
                  >
                    <img src={languageFlags[code]} alt={code} className="mx-auto h-4 w-6 rounded-[2px] object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            className="rounded-full p-2 text-stone-600 transition hover:bg-stone-100 lg:hidden"
          >
            <Search size={18} />
          </button>

         
          <Link to="/cart" className="relative rounded-full p-2 text-stone-600 transition hover:bg-stone-100">
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-stone-900 px-1 text-xs text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {showSearch && (
        <div className="border-t border-stone-200 bg-white px-4 pb-4 pt-2 lg:hidden">
          <form onSubmit={submitSearch} className="flex items-center rounded-full border border-stone-300 px-3 py-2">
            <Search size={16} className="text-stone-500" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t("searchProductsPlaceholder")}
              className="ml-2 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400"
            />
          </form>
        </div>
      )}
    </header>
  )
}

export default Navbar
