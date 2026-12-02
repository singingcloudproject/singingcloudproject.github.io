import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import Hero from '../components/Hero.jsx'
import PortfolioGrid from '../components/Portfolio.jsx'
import { ContactSection } from '../components/Contact.jsx'
import { XpWindow } from '../components/Xp.jsx'
import { CtaRow, LiveDemos, Steps, PriceList, Faq, FreeCheck, Referral, Industries } from '../components/Sections.jsx'
import { PORTFOLIO } from '../data/portfolio.js'
import { reveal, stagger } from '../lib/motion.js'
import { useMeta } from '../lib/meta.js'
import { useI18n } from '../i18n.jsx'

function Pitch() {
  const { t, c, p } = useI18n()
  return (
    <section id="services" className="relative scroll-mt-16 py-16 sm:py-24" aria-labelledby="services-title">
      <div className="wrap">
        <motion.div {...reveal} className="max-w-3xl">
          <p className="xp-kicker !text-white">{t.home.kicker}</p>
          <h2 id="services-title" className="pixel mt-3 text-5xl leading-none text-white sm:text-6xl">{t.home.h2}</h2>
          <p className="mt-5 text-lg text-white">{t.home.intro}</p>
          <CtaRow className="mt-7" />
        </motion.div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {c.SERVICES.map((s, i) => (
            <motion.li key={s.id} {...stagger(i, 0.05)}>
              <Link to={p.service(s.slug)} className="xp-window group block h-full">
                <span className="xp-titlebar"><span className="xp-title">{s.name}</span></span>
                <span className="xp-body block h-full p-5">
                  <span className="block text-sm font-bold text-[#2f62c8]">{s.kicker}</span>
                  <span className="pixel mt-1 block text-[26px] leading-tight text-[#003399] group-hover:underline">{s.headline}</span>
                  <span className="mt-3 block text-[15px] text-[#1a1a1a]">{s.does[0]}.</span>
                  <span className="xp-btn mt-4 inline-flex">{t.home.see} {s.short} <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            </motion.li>
          ))}
          <motion.li {...stagger(c.SERVICES.length, 0.05)}>
            <Link to={p.check()} className="xp-panel flex h-full flex-col justify-center p-5 hover:bg-white">
              <span className="pixel text-[28px] leading-tight text-[#3c9a2c]">{t.home.notSure}</span>
              <span className="mt-2 text-[15px] text-black">{t.home.notSureText}</span>
              <span className="xp-btn xp-btn-default mt-4 self-start">{t.home.notSureBtn}</span>
            </Link>
          </motion.li>
        </ul>
      </div>
    </section>
  )
}

function ProductAds() {
  const { t, c, p, lang } = useI18n()
  const featured = ['perfume-teaser', 'moonlight', 'fine-jewelry', 'latte-wave', 'rouge', 'game-banners', 'fig-honey', 'cafe-food']
  const adsPage = c.SERVICES.find((s) => s.id === 'ads')
  return (
    <section id="work" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="work-title">
      <div className="wrap">
        <XpWindow title={t.ads.win} bodyClassName="p-4 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="xp-kicker">{t.home.adsKicker}</p>
              <h2 id="work-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">{t.home.adsTitle}</h2>
              <p className="mt-3 text-[17px] text-[#222]">{t.home.adsIntro}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={p.service(adsPage.slug)} className="xp-btn xp-btn-lg xp-btn-default">{t.home.adsBtn}</Link>
              {lang === 'en' && <Link to="/work" className="xp-btn xp-btn-lg">{t.home.allWork(PORTFOLIO.length)}</Link>}
            </div>
          </div>
          <div className="mt-8"><PortfolioGrid only={(x) => featured.includes(x.id)} showFilters={false} /></div>
        </XpWindow>
      </div>
    </section>
  )
}

function Markets() {
  const { t, c, p } = useI18n()
  return (
    <section className="py-10" aria-labelledby="who-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-7">
          <h2 id="who-title" className="pixel text-3xl text-[#003399] sm:text-4xl">{t.home.markets}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">{c.AUDIENCE.map((a) => <li key={a.id} className="xp-chip">{a.label}</li>)}</ul>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {c.NICHES.filter((n) => n.kind !== 'industry').map((n) => (
              <li key={n.id}>
                <Link to={p.niche(n.slug)} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
                  <span className="font-bold text-[#003399]">{n.h1} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function BlogTeaser() {
  const { t, c, p } = useI18n()
  return (
    <section className="py-10" aria-labelledby="blog-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="blog-title" className="pixel text-3xl text-[#003399] sm:text-4xl">{t.blog.from}</h2>
            <Link to={p.blog()} className="xp-btn">{t.blog.all}</Link>
          </div>
          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            {c.POSTS.map((x) => (
              <li key={x.slug}>
                <Link to={p.post(x.slug)} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
                  <span className="font-bold text-[#003399]">{x.h1}</span>
                  <span className="mt-1 block text-[15px] text-black">{x.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const { t, c } = useI18n()
  useMeta()
  return (
    <>
      <Hero />
      <Pitch />
      <LiveDemos />
      <Industries />
      <ProductAds />
      <Markets />
      <Steps cta={t.cta.check} />
      <PriceList cta={t.cta.check} />
      <Faq faqs={c.HOME_FAQS} cta={t.cta.check} />
      <FreeCheck />
      <Referral />
      <BlogTeaser />
      <ContactSection />
    </>
  )
}
