import { PORTFOLIO } from '../data/portfolio.js'
import PortfolioGrid from '../components/Portfolio.jsx'
import { ContactSection } from '../components/Contact.jsx'
import { XpWindow } from '../components/Xp.jsx'
import { BrandIcon } from '../components/Brand.jsx'
import { PageHero, Block, Checklist, LiveDemos, PriceList, Steps, Faq, FreeCheck, RelatedLinks, Industries } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'
import { useI18n } from '../i18n.jsx'

// Picture for pages without a cover: a search box with the page's keyword, because that's what the page is for
function SearchArt({ query, lang }) {
  return (
    <div className="flex aspect-[16/10] flex-col justify-center gap-4 bg-[radial-gradient(circle_at_50%_30%,#ffffff_0%,#e6efff_60%,#c4d8f7_100%)] p-6" aria-hidden="true">
      <div className="flex items-center gap-3 rounded-full border border-[#c9d3e6] bg-white px-4 py-3 shadow">
        <BrandIcon name="google" size={22} /><span className="truncate text-[15px] text-[#333]">{query}</span>
      </div>
      <div className="rounded-md border border-[#c9d3e6] bg-white p-4 shadow">
        <p className="text-[13px] text-[#1a7f37]">{lang === 'ru' ? 'vashbiznes.ru' : 'yourbusiness.com'}</p>
        <p className="text-[17px] font-bold text-[#1a0dab]">{lang === 'ru' ? 'Ваш бизнес: тот самый ответ, который искали' : 'Your business: the answer they were looking for'}</p>
        <p className="mt-1 text-[13px] text-[#444]">{lang === 'ru' ? 'Быстро, понятно и в одном касании от сообщения вам.' : 'Fast, clear, and one tap from a message to you.'}</p>
      </div>
    </div>
  )
}

function Art({ s, lang }) {
  if (s.id === 'ads') {
    // reduce motion: the still frame instead of the looping video
    return matchMedia('(prefers-reduced-motion: reduce)').matches
      ? <img src={s.cover} alt={lang === 'ru' ? 'ИИ-тизер духов: чёрный с золотом флакон в тёплом свете' : 'AI perfume teaser ad: a black and gold bottle in golden light'} className="aspect-[4/5] w-full object-cover" />
      : <video src="/media/video/perfume-teaser-loop.mp4" poster={s.cover} autoPlay muted loop playsInline className="aspect-[4/5] w-full object-cover" aria-label={lang === 'ru' ? 'ИИ-тизер духов' : 'AI perfume teaser ad'} />
  }
  if (s.cover) return <img src={s.cover} alt={lang === 'ru' ? 'Пример дизайна сайта: ювелирный бутик' : 'Website design example: the luxury jewelry store'} width="1440" height="900" className="aspect-[16/10] w-full object-cover" />
  return <SearchArt query={s.keyword} lang={lang} />
}

export default function ServicePage({ item: s }) {
  const { t, p, lang } = useI18n()
  useMeta(s.title, s.description)
  const ads = s.id === 'ads'
  const work = ads ? PORTFOLIO.filter((x) => x.services.includes('ads')) : []

  return (
    <>
      <PageHero crumbs={[[t.crumbs.services, `${p.home()}#services`], [s.name]]} win={`${s.name}.exe`} kicker={s.kicker} h1={s.h1}
        lead={s.headline} intro={s.intro} cta={s.cta} art={<Art s={s} lang={lang} />} />

      <Block id="does" win={t.does.win} kicker={t.does.kicker} title={t.does.title(s.short)} cta={s.cta}>
        <Checklist className="mt-6" items={s.does} />
      </Block>

      {ads ? (
        <section className="py-10 sm:py-14" aria-labelledby="examples-title">
          <div className="wrap">
            <XpWindow title={t.ads.win} bodyClassName="p-4 sm:p-7">
              <h2 id="examples-title" className="pixel text-4xl text-[#003399] sm:text-5xl">{t.ads.title}</h2>
              <div className="mt-6"><PortfolioGrid only={(x) => work.includes(x)} showFilters={false} /></div>
            </XpWindow>
          </div>
        </section>
      ) : <LiveDemos />}

      <PriceList keys={s.prices} cta={s.cta} />
      <Steps />
      <Faq faqs={s.faqs} title={t.faq.titleFor(s.short)} cta={s.cta} />
      <FreeCheck />
      <RelatedLinks slugs={s.related} />
      <Industries />
      <ContactSection service={s} />
    </>
  )
}
