import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import { XpWindow } from './Xp.jsx'
import { EnquiryForm, DirectButtons } from './Contact.jsx'
import { PRICES, RATES, SITE, priceText, money } from '../config/site.js'
import { PORTFOLIO } from '../data/portfolio.js'
import { reveal, stagger } from '../lib/motion.js'
import { useI18n } from '../i18n.jsx'

/* Building blocks shared by the home, service, landing and blog pages (Windows XP style), in English or Russian. */

const H2 = ({ id, children, className = '' }) => <h2 id={id} className={`pixel text-4xl leading-tight text-[#003399] sm:text-5xl ${className}`}>{children}</h2>

/** Main call to action pair: free website check + contact. */
export function CtaRow({ cta, className = '' }) {
  const { t, p } = useI18n()
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Link to={p.check()} className="xp-btn xp-btn-lg xp-btn-default">{cta || t.cta.check}</Link>
      <Link to={p.contact()} className="xp-btn xp-btn-lg">{t.cta.message}</Link>
    </div>
  )
}

/** Top of every inner page: breadcrumb, H1, promise, call to action, optional picture. */
export function PageHero({ crumbs = [], win, kicker, h1, lead, intro, cta, art, children }) {
  const { t, p } = useI18n()
  return (
    <section className="relative pb-6 pt-24 sm:pt-32">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="text-sm text-white">
          <Link to={p.home()} className="underline-offset-4 hover:underline">{t.crumbs.home}</Link>
          {crumbs.map(([label, to]) => <span key={label}> <span aria-hidden="true">›</span> {to ? <Link to={to} className="underline-offset-4 hover:underline">{label}</Link> : <span aria-current="page">{label}</span>}</span>)}
        </nav>
        <XpWindow title={win} className="mt-4" bodyClassName={`grid items-center gap-8 p-5 sm:p-10 ${art ? 'lg:grid-cols-[1.15fr_1fr]' : ''}`}>
          <div>
            {kicker && <p className="xp-kicker">{kicker}</p>}
            <h1 className="pixel mt-3 text-[clamp(36px,6.5vw,60px)] leading-[1.02] text-[#003399]">{h1}</h1>
            {lead && <p className="mt-4 max-w-xl text-xl font-bold text-black">{lead}</p>}
            {intro && <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-[#1a1a1a]">{intro}</p>}
            {children}
            {cta !== false && <CtaRow cta={cta} className="mt-7" />}
          </div>
          {art && <div className="xp-inset relative mx-auto w-full max-w-[460px] overflow-hidden">{art}</div>}
        </XpWindow>
      </div>
    </section>
  )
}

/** Window section with a heading, used for most blocks. */
export function Block({ id, win, title, kicker, children, cta, className = '' }) {
  const hid = `${id}-title`
  return (
    <section id={id} className={`scroll-mt-16 py-10 sm:py-14 ${className}`} aria-labelledby={hid}>
      <div className="wrap">
        <motion.div {...reveal}>
          <XpWindow title={win} bodyClassName="p-5 sm:p-8">
            {kicker && <p className="xp-kicker">{kicker}</p>}
            <H2 id={hid} className={kicker ? 'mt-2' : ''}>{title}</H2>
            {children}
            {cta && <CtaRow cta={cta} className="mt-8" />}
          </XpWindow>
        </motion.div>
      </div>
    </section>
  )
}

export function Checklist({ items, className = '' }) {
  return (
    <ul className={`grid gap-3 ${className}`}>
      {items.map((d) => <li key={d} className="flex gap-3 border-b border-[#cfcab8] pb-3 text-[17px] text-black"><span className="xp-check mt-0.5" aria-hidden="true">✓</span>{d}</li>)}
    </ul>
  )
}

/** Problems → solutions, side by side. */
export function Problems({ items, cta }) {
  const { t } = useI18n()
  return (
    <Block id="problems" win={t.problems.win} kicker={t.problems.kicker} title={t.problems.title} cta={cta}>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map(([pain, fix], i) => (
          <motion.li key={pain} {...stagger(i)} className="xp-inset p-5">
            <p className="font-bold text-[#b00000]"><span aria-hidden="true">✗ </span>{pain}</p>
            <p className="mt-2 text-[16px] text-black"><span className="xp-check" aria-hidden="true">✓ </span>{fix}</p>
          </motion.li>
        ))}
      </ul>
    </Block>
  )
}

export function Steps({ cta }) {
  const { t, c } = useI18n()
  return (
    <Block id="process" win={t.process.win} kicker={t.process.kicker} title={t.process.title} cta={cta}>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {c.PROCESS.map(([title, d], i) => (
          <motion.li key={title} {...stagger(i, 0.08)} className="xp-inset p-5">
            <span className="pixel text-5xl text-[#3c9a2c]" aria-hidden="true">0{i + 1}</span>
            <h3 className="mt-2 text-lg font-bold text-black">{title}</h3>
            <p className="mt-1.5 text-[15px] text-[#222]">{d}</p>
          </motion.li>
        ))}
      </ol>
    </Block>
  )
}

/** "Starting from" prices; `currency` adds the approximate local price under the USD one. */
export function PriceList({ keys = Object.keys(PRICES), currency, cta }) {
  const { t, lang } = useI18n()
  return (
    <Block id="prices" win={t.prices.win} kicker={t.prices.kicker} title={t.prices.title} cta={cta}>
      <p className="mt-3 max-w-2xl text-[17px] text-[#222]">{t.prices.intro}</p>
      {lang === 'ru' && (
        <div className="xp-inset mt-5 border-2 !border-[#3c9a2c] p-5">
          <p className="pixel text-2xl text-[#3c9a2c]">{t.prices.launchTitle(SITE.launchOffer.clients)}</p>
          <p className="mt-1 text-[17px] font-bold text-black">{t.prices.launchText(money(SITE.launchOffer.usd, 'USD', lang), money(SITE.launchOffer.usd, 'RUB', lang))}</p>
        </div>
      )}
      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {keys.map((k) => {
          const pr = priceText(k, lang, currency)
          return (
            <div key={k} className="xp-inset p-5">
              <dt className="font-bold text-black">{PRICES[k].label[lang]}</dt>
              <dd className="pixel mt-1 text-3xl text-[#003399]">{pr.main}</dd>
              {pr.local && <dd className="mt-0.5 text-[17px] font-bold text-[#2f62c8]">{pr.local}</dd>}
              {PRICES[k].note && <dd className="mt-1 text-sm text-[#333]">{PRICES[k].note[lang]}</dd>}
            </div>
          )
        })}
      </dl>
      {lang === 'ru' && <p className="mt-4 text-[15px] text-[#222]">{t.prices.pay}</p>}
      {currency && <p className="mt-4 text-sm text-[#333]">{t.prices.approx(new Date(RATES.date).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>}
    </Block>
  )
}

/** Accessible FAQ list (native details/summary). The matching FAQPage schema is written at build time. */
export function Faq({ faqs, title, cta }) {
  const { t } = useI18n()
  return (
    <Block id="faq" win={t.faq.win} kicker={t.faq.kicker} title={title || t.faq.title} cta={cta}>
      <div className="mt-6 grid gap-2">
        {faqs.map(([q, a]) => (
          <details key={q} className="xp-inset group">
            <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-[17px] font-bold text-black">
              {q}<span aria-hidden="true" className="text-[#003399] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="px-4 pb-4 text-[16px] leading-relaxed text-[#1a1a1a]">{a}</p>
          </details>
        ))}
      </div>
    </Block>
  )
}

/** Lead magnet: free website check with its own form. */
export function FreeCheck({ headingLevel = 2 }) {
  const { t } = useI18n()
  const H = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <section id="free-check" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="check-title">
      <div className="wrap">
        <motion.div {...reveal}>
          <XpWindow title={t.check.win} bodyClassName="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
            <div>
              <p className="xp-kicker">{t.check.kicker}</p>
              <H id="check-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">{t.check.title}</H>
              <p className="mt-4 text-[17px] text-[#222]">{t.check.intro}</p>
              <Checklist className="mt-5" items={t.check.items} />
            </div>
            <EnquiryForm check />
          </XpWindow>
        </motion.div>
      </div>
    </section>
  )
}

export function Referral() {
  const { t, lang } = useI18n()
  const r = SITE.referralReward[lang]
  return (
    <Block id="refer" win={t.refer.win} kicker={t.refer.kicker} title={t.refer.title(r)}>
      <p className="mt-3 max-w-2xl text-[17px] text-[#222]">{t.refer.intro(r)}</p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {t.refer.steps(r).map(([title, d]) => (
          <li key={title} className="xp-inset p-5">
            <h3 className="text-lg font-bold text-black">{title}</h3>
            <p className="mt-1 text-[15px] text-[#222]">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap gap-3">
        <a className="xp-btn xp-btn-lg xp-btn-default" href={`mailto:${SITE.email}?subject=${encodeURIComponent(t.refer.subject)}`}>{t.refer.email}</a>
        <DirectButtons compact />
      </div>
    </Block>
  )
}

/** Web Design & Development portfolio: one card per real website, with a live demo button. */
export function LiveDemos({ ids, title, headingLevel = 2 }) {
  const { t, lang } = useI18n()
  const sites = PORTFOLIO.filter((x) => x.category === 'websites' && (!ids || ids.includes(x.id))).map((x) => (lang === 'ru' && x.ru ? { ...x, ...x.ru } : x))
  const H = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <section id="websites" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="demos-title">
      <div className="wrap">
        <XpWindow title={t.demos.win} bodyClassName="p-5 sm:p-8">
          <p className="xp-kicker">{t.demos.kicker}</p>
          <H id="demos-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">{title || t.demos.title}</H>
          <p className="mt-3 max-w-2xl text-[17px] text-[#222]">{t.demos.intro}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {sites.map((s) => (
              <motion.article key={s.id} {...reveal} className="xp-inset flex flex-col overflow-hidden">
                <img src={`/media/${s.shots.desktop}`} alt={s.alt} loading="lazy" decoding="async" width="1440" height="900" className="aspect-[16/10] w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  {s.kind && <p className="text-sm font-bold text-[#2f62c8]">{s.kind}</p>}
                  <h3 className="pixel mt-1 text-3xl text-black">{s.title}</h3>
                  <dl className="mt-3 grid gap-3 text-[16px] text-[#1a1a1a]">
                    <div><dt className="font-bold">{t.demos.goal}</dt><dd>{s.goal}</dd></div>
                    <div><dt className="font-bold">{t.demos.built}</dt><dd>{s.built}</dd></div>
                  </dl>
                  <div className="mt-auto pt-5">
                    <a href={s.url} target="_blank" rel="noopener" data-demo={s.id} className="xp-btn xp-btn-lg xp-btn-default">
                      {t.demos.view} <span aria-hidden="true">↗</span><span className="sr-only">{t.demos.newTab}</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </XpWindow>
      </div>
    </section>
  )
}

/** Internal links to related service pages (slugs in the current language). */
export function RelatedLinks({ slugs, title }) {
  const { t, c, p } = useI18n()
  const list = slugs.map((sl) => c.SERVICES.find((s) => s.slug === sl)).filter(Boolean)
  return (
    <section className="py-10" aria-labelledby="related-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-6">
          <h2 id="related-title" className="pixel text-3xl text-[#003399]">{title || t.related.title}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {list.map((s) => (
              <li key={s.id}>
                <Link to={p.service(s.slug)} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
                  <span className="font-bold text-[#003399]">{s.name} →</span>
                  <span className="mt-1 block text-[15px] text-black">{s.headline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** Industries grid: links to every industry page in the current language. */
export function Industries({ exclude }) {
  const { t, c, p } = useI18n()
  const list = c.NICHES.filter((n) => n.kind === 'industry' && n.id !== exclude)
  return (
    <section id="industries" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="industries-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-7">
          <p className="xp-kicker">{t.industries.kicker}</p>
          <h2 id="industries-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">{t.industries.title}</h2>
          <p className="mt-3 max-w-2xl text-[17px] text-[#222]">{t.industries.intro}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((n) => (
              <li key={n.id}>
                <Link to={p.niche(n.slug)} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
                  <span className="font-bold text-[#003399]">{n.name} →</span>
                  <span className="mt-1 block text-[15px] text-black">{n.kicker}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
