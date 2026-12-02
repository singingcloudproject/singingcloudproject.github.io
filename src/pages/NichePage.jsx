import { PORTFOLIO } from '../data/portfolio.js'
import PortfolioGrid from '../components/Portfolio.jsx'
import { ContactSection } from '../components/Contact.jsx'
import { XpWindow } from '../components/Xp.jsx'
import { PageHero, Problems, LiveDemos, Steps, PriceList, Faq, FreeCheck, RelatedLinks, Referral, Industries } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'
import { useI18n } from '../i18n.jsx'

/** Industry, local-market and product-brand landing pages (English or Russian). */
export default function NichePage({ item: n }) {
  const { t } = useI18n()
  useMeta(n.title, n.description)
  const work = PORTFOLIO.filter((x) => n.work.includes(x.id))
  return (
    <>
      <PageHero crumbs={[[n.name]]} win={`${n.name}.exe`} kicker={n.kicker} h1={n.h1} intro={n.intro} cta={n.cta} />
      <Problems items={n.problems} cta={n.cta} />
      <LiveDemos ids={n.demos} title={t.demos.titleShort} />
      {work.length > 0 && (
        <section className="py-10 sm:py-14" aria-labelledby="ads-title">
          <div className="wrap">
            <XpWindow title={t.ads.win} bodyClassName="p-4 sm:p-7">
              <h2 id="ads-title" className="pixel text-4xl text-[#003399] sm:text-5xl">{t.ads.titleNiche}</h2>
              <div className="mt-6"><PortfolioGrid only={(x) => work.includes(x)} showFilters={false} /></div>
            </XpWindow>
          </div>
        </section>
      )}
      <Steps cta={n.cta} />
      <PriceList keys={n.prices} currency={n.currency} cta={n.cta} />
      <Faq faqs={n.faqs} cta={n.cta} />
      <FreeCheck />
      <RelatedLinks slugs={n.services} />
      {n.kind === 'industry' && <Industries exclude={n.id} />}
      <Referral />
      <ContactSection />
    </>
  )
}
