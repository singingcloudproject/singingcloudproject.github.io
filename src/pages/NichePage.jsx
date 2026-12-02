import { NICHES } from '../data/niches.js'
import { PORTFOLIO } from '../data/portfolio.js'
import PortfolioGrid from '../components/Portfolio.jsx'
import { ContactSection } from '../components/Contact.jsx'
import { XpWindow } from '../components/Xp.jsx'
import { PageHero, Problems, LiveDemos, Steps, PriceList, Faq, FreeCheck, RelatedLinks, Referral } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'

export default function NichePage({ slug }) {
  const n = NICHES.find((x) => x.slug === slug)
  useMeta(n.title, n.description)
  const work = PORTFOLIO.filter((p) => n.work.includes(p.id))
  return (
    <>
      <PageHero crumbs={[[n.name]]} win={`${n.name}.exe`} kicker={n.kicker} h1={n.h1} intro={n.intro} cta={n.cta} />
      <Problems items={n.problems} cta={n.cta} />
      <LiveDemos ids={n.demos} title="Live demos you can try" />
      {work.length > 0 && (
        <section className="py-10 sm:py-14" aria-labelledby="ads-title">
          <div className="wrap">
            <XpWindow title="My Pictures - Product ads" bodyClassName="p-4 sm:p-7">
              <h2 id="ads-title" className="pixel text-4xl text-[#003399] sm:text-5xl">Product ads and visuals</h2>
              <div className="mt-6"><PortfolioGrid only={(p) => work.includes(p)} showFilters={false} /></div>
            </XpWindow>
          </div>
        </section>
      )}
      <Steps cta={n.cta} />
      <PriceList keys={n.prices} cta={n.cta} />
      <Faq faqs={n.faqs} cta={n.cta} />
      <FreeCheck />
      <RelatedLinks slugs={n.services} />
      <Referral />
      <ContactSection />
    </>
  )
}
