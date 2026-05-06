import { Globe, Mail, Phone } from "lucide-react"
import { useI18n } from "../store/I18nContext.jsx"

function Footer() {
  const { t } = useI18n()

  return (
    <footer id="contact" className="scroll-mt-28 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <h4 className="mb-3 text-lg font-semibold text-stone-900">{t("joinNewsletter")}</h4>
          <p className="mb-4 text-sm text-stone-600">{t("newsletterText")}</p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder={t("yourEmail")}
              className="w-full rounded-full border border-stone-300 px-4 py-2 text-sm outline-none focus:border-stone-500"
            />
            <button type="button" className="rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white">
              {t("subscribe")}
            </button>
          </div>
        </div>

        <div>
          <h4 className="mb-3 text-lg font-semibold text-stone-900">{t("quickLinks")}</h4>
          <ul className="space-y-2 text-sm text-stone-600">
            <li>{t("about")}</li>
            <li>{t("faq")}</li>
            <li>{t("navContact")}</li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-lg font-semibold text-stone-900">{t("followUs")}</h4>
          <div className="flex gap-3 text-stone-600">
            <button type="button" className="rounded-full border border-stone-300 p-2 transition hover:bg-stone-100">
              <Globe size={16} />
            </button>
            <button type="button" className="rounded-full border border-stone-300 p-2 transition hover:bg-stone-100">
              <Mail size={16} />
            </button>
            <button type="button" className="rounded-full border border-stone-300 p-2 transition hover:bg-stone-100">
              <Phone size={16} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
