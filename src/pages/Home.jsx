import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import Hero from '../components/Hero.jsx'
import PortfolioGrid from '../components/Portfolio.jsx'
import { ContactSection } from '../components/Contact.jsx'
import { XpWindow } from '../components/Xp.jsx'
import { CtaRow, LiveDemos, Steps, PriceList, Faq, FreeCheck, Referral } from '../components/Sections.jsx'
import { SERVICES, AUDIENCE, HOME_FAQS } from '../data/services.js'
import { NICHES } from '../data/niches.js'
import { POSTS } from '../data/posts.js'
import { PORTFOLIO } from '../data/portfolio.js'
import { reveal, stagger } from '../lib/motion.js'
import { useMeta, HOME_DESC } from '../lib/meta.js'

function Pitch() {
  return (
    <section id="services" className="relative scroll-mt-16 py-16 sm:py-24" aria-labelledby="services-title">
      <div className="wrap">
        <motion.div {...reveal} className="max-w-3xl">
          <p className="xp-kicker !text-white">Websites that sell, plus product ads</p>
          <h2 id="services-title" className="pixel mt-3 text-5xl leading-none text-white sm:text-6xl">More sales and enquiries from a website that keeps selling.</h2>
          <p className="mt-5 text-lg text-white">Social media is not a search engine. When people are ready to buy, they search on Google and Safari and land on websites. I build websites that rank and convert, and product ads that bring the right people to them.</p>
          <CtaRow className="mt-7" />
        </motion.div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <motion.li key={s.id} {...stagger(i, 0.05)}>
              <Link to={`/services/${s.slug}`} className="xp-window group block h-full">
                <span className="xp-titlebar"><span className="xp-title">{s.name}</span></span>
                <span className="xp-body block h-full p-5">
                  <span className="block text-sm font-bold text-[#2f62c8]">{s.kicker}</span>
                  <span className="pixel mt-1 block text-[26px] leading-tight text-[#003399] group-hover:underline">{s.headline}</span>
                  <span className="mt-3 block text-[15px] text-[#1a1a1a]">{s.does[0]}.</span>
                  <span className="xp-btn mt-4 inline-flex">See {s.short} <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            </motion.li>
          ))}
          <motion.li {...stagger(SERVICES.length, 0.05)}>
            <Link to="/free-website-check" className="xp-panel flex h-full flex-col justify-center p-5 hover:bg-white">
              <span className="pixel text-[28px] leading-tight text-[#3c9a2c]">Not sure what you need?</span>
              <span className="mt-2 text-[15px] text-black">Get a free website check and I’ll tell you what would bring you the most enquiries.</span>
              <span className="xp-btn xp-btn-default mt-4 self-start">Get my free check</span>
            </Link>
          </motion.li>
        </ul>
      </div>
    </section>
  )
}

function ProductAds() {
  const featured = ['perfume-teaser', 'moonlight', 'fine-jewelry', 'latte-wave', 'rouge', 'game-banners', 'fig-honey', 'cafe-food']
  return (
    <section id="work" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="work-title">
      <div className="wrap">
        <XpWindow title="My Pictures - Product ads" bodyClassName="p-4 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="xp-kicker">Product ads</p>
              <h2 id="work-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">Ads that bring buyers to your website</h2>
              <p className="mt-3 text-[17px] text-[#222]">AI product videos, product photos and campaign visuals, planned in storyboards and made to match your brand.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/services/product-ads" className="xp-btn xp-btn-lg xp-btn-default">Product ads</Link>
              <Link to="/work" className="xp-btn xp-btn-lg">See all {PORTFOLIO.length} pieces</Link>
            </div>
          </div>
          <div className="mt-8"><PortfolioGrid only={(p) => featured.includes(p.id)} showFilters={false} /></div>
        </XpWindow>
      </div>
    </section>
  )
}

function WhoFor() {
  return (
    <section className="py-10" aria-labelledby="who-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-7">
          <h2 id="who-title" className="pixel text-3xl text-[#003399] sm:text-4xl">Made for businesses with something to sell</h2>
          <ul className="mt-4 flex flex-wrap gap-2">{AUDIENCE.map((a) => <li key={a.id} className="xp-chip">{a.label}</li>)}</ul>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {NICHES.map((n) => (
              <li key={n.slug}>
                <Link to={`/${n.slug}`} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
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
  return (
    <section className="py-10" aria-labelledby="blog-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="blog-title" className="pixel text-3xl text-[#003399] sm:text-4xl">From the blog</h2>
            <Link to="/blog" className="xp-btn">All articles</Link>
          </div>
          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            {POSTS.map((p) => (
              <li key={p.slug}>
                <Link to={`/blog/${p.slug}`} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
                  <span className="font-bold text-[#003399]">{p.h1}</span>
                  <span className="mt-1 block text-[15px] text-black">{p.description}</span>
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
  useMeta(null, HOME_DESC)
  return (
    <>
      <Hero />
      <Pitch />
      <LiveDemos />
      <ProductAds />
      <WhoFor />
      <Steps cta="Get my free website check" />
      <PriceList cta="Get my free website check" />
      <Faq faqs={HOME_FAQS} cta="Get my free website check" />
      <FreeCheck />
      <Referral />
      <BlogTeaser />
      <ContactSection />
    </>
  )
}
