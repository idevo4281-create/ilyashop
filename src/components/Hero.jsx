import { useI18n } from "../store/I18nContext.jsx"

function Hero() {
  const { t } = useI18n()

  return (
    <section className="mb-14 overflow-hidden rounded-3xl bg-gradient-to-r from-stone-100 to-rose-50">
      <div className="grid items-center gap-6 px-8 py-14 md:grid-cols-2 md:px-12">
        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.25em] text-stone-500">{t("heroBadge")}</p>
          <h1 className="brand-heading mb-4 text-4xl leading-tight md:text-5xl">
            {t("heroTitle")}
          </h1>
          <p className="mb-6 max-w-md text-stone-600">
            {t("heroDescription")}
          </p>
          <a
            href="#collections"
            className="inline-flex rounded-full bg-stone-900 px-6 py-3 text-sm font-medium !text-white transition hover:bg-stone-700 hover:!text-white"
          >
            {t("heroCta")}
          </a>
        </div>
        <img
          src="/hero.jpg"
          alt="Summer collection banner"
          className="h-[400px] w-full rounded-2xl object-cover object-top"
        />
      </div>
    </section>
  )
}

export default Hero
