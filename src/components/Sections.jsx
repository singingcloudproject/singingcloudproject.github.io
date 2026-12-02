import { Link } from 'react-router-dom'
import { m as motion } from 'framer-motion'
import { XpWindow } from './Xp.jsx'
import { EnquiryForm, DirectButtons } from './Contact.jsx'
import { PRICES, SITE } from '../config/site.js'
import { PROCESS, SERVICES } from '../data/services.js'
import { PORTFOLIO } from '../data/portfolio.js'
import { reveal, stagger } from '../lib/motion.js'

/* Building blocks shared by the home, service, niche and blog pages (Windows XP style). */

const H2 = ({ id, children, className = '' }) => <h2 id={id} className={`pixel text-4xl leading-tight text-[#003399] sm:text-5xl ${className}`}>{children}</h2>

/** Main call to action pair: free website check + contact. */
export function CtaRow({ cta = 'Get my free website check', className = '' }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Link to="/free-website-check" className="xp-btn xp-btn-lg xp-btn-default">{cta}</Link>
      <Link to="/contact" className="xp-btn xp-btn-lg">Message me</Link>
    </div>
  )
}

/** Top of every inner page: breadcrumb, H1, promise, call to action, optional picture. */
export function PageHero({ crumbs = [], win, kicker, h1, lead, intro, cta, art, children }) {
  return (
    <section className="relative pb-6 pt-24 sm:pt-32">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="text-sm text-white">
          <Link to="/" className="underline-offset-4 hover:underline">Home</Link>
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
  return (
    <Block id="problems" win="Problems.txt" kicker="Sound familiar?" title="What’s costing you clients, and how I fix it" cta={cta}>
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
  return (
    <Block id="process" win="How it works" kicker="Process" title="From first message to a website that sells" cta={cta}>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROCESS.map(([t, d], i) => (
          <motion.li key={t} {...stagger(i, 0.08)} className="xp-inset p-5">
            <span className="pixel text-5xl text-[#3c9a2c]" aria-hidden="true">0{i + 1}</span>
            <h3 className="mt-2 text-lg font-bold text-black">{t}</h3>
            <p className="mt-1.5 text-[15px] text-[#222]">{d}</p>
          </motion.li>
        ))}
      </ol>
    </Block>
  )
}

export function PriceList({ keys = Object.keys(PRICES), cta }) {
  return (
    <Block id="prices" win="Prices" kicker="Starting from" title="Clear prices, fixed before we start" cta={cta}>
      <p className="mt-3 max-w-2xl text-[17px] text-[#222]">After the free website check you get a fixed quote for your project. These are the starting points (USD).</p>
      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {keys.map((k) => (
          <div key={k} className="xp-inset p-5">
            <dt className="font-bold text-black">{PRICES[k].label}</dt>
            <dd className="pixel mt-1 text-3xl text-[#003399]">{PRICES[k].value}</dd>
            {PRICES[k].note && <dd className="mt-1 text-sm text-[#333]">{PRICES[k].note}</dd>}
          </div>
        ))}
      </dl>
    </Block>
  )
}

/** Accessible FAQ list (native details/summary). The matching FAQPage schema is written at build time. */
export function Faq({ faqs, title = 'Questions people ask before they start', cta }) {
  return (
    <Block id="faq" win="Help and Support" kicker="FAQ" title={title} cta={cta}>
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
  const H = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <section id="free-check" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="check-title">
      <div className="wrap">
        <motion.div {...reveal}>
          <XpWindow title="Free website check.exe" bodyClassName="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
            <div>
              <p className="xp-kicker">Free, no obligation</p>
              <H id="check-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">Free website check: I’ll review your site and send 3 fixes</H>
              <p className="mt-4 text-[17px] text-[#222]">Send me your website, or your Instagram if you don’t have a site yet. I look at it the way a buyer would and send you 3 specific fixes that would bring more enquiries.</p>
              <Checklist className="mt-5" items={['How it looks and loads on a phone', 'Whether Google can find and understand it', 'Where visitors get stuck before contacting you']} />
            </div>
            <EnquiryForm check />
          </XpWindow>
        </motion.div>
      </div>
    </section>
  )
}

export function Referral() {
  const reward = SITE.referralReward
  return (
    <Block id="refer" win="Refer a client" kicker="Referrals" title={`Refer a client and get ${reward}`}>
      <p className="mt-3 max-w-2xl text-[17px] text-[#222]">Know a business that needs a website or product ads? Introduce us. For every referred project that goes ahead, you get {reward}.</p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {[['Introduce us', 'Send them my link, or send me their name and how to reach them.'],
          ['They start a project', 'I take it from there: free website check, plan and fixed quote.'],
          ['You get your reward', `${reward[0].toUpperCase()}${reward.slice(1)}, paid once their project is paid.`]].map(([t, d]) => (
          <li key={t} className="xp-inset p-5">
            <h3 className="text-lg font-bold text-black">{t}</h3>
            <p className="mt-1 text-[15px] text-[#222]">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap gap-3">
        <a className="xp-btn xp-btn-lg xp-btn-default" href={`mailto:${SITE.email}?subject=${encodeURIComponent('Client referral')}`}>Refer a client by email</a>
        <DirectButtons compact />
      </div>
    </Block>
  )
}

/** Web Design & Development portfolio: one card per real website, with a live demo button. */
export function LiveDemos({ ids, title = 'Web design & development: live demos', headingLevel = 2 }) {
  const sites = PORTFOLIO.filter((p) => p.category === 'websites' && (!ids || ids.includes(p.id)))
  const H = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <section id="websites" className="scroll-mt-16 py-10 sm:py-14" aria-labelledby="demos-title">
      <div className="wrap">
        <XpWindow title="My Websites" bodyClassName="p-5 sm:p-8">
          <p className="xp-kicker">Portfolio</p>
          <H id="demos-title" className="pixel mt-2 text-4xl leading-tight text-[#003399] sm:text-5xl">{title}</H>
          <p className="mt-3 max-w-2xl text-[17px] text-[#222]">Real websites you can open and try on your own phone.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {sites.map((s) => (
              <motion.article key={s.id} {...reveal} className="xp-inset flex flex-col overflow-hidden">
                <img src={`/media/${s.shots.desktop}`} alt={s.alt} loading="lazy" decoding="async" width="1440" height="900" className="aspect-[16/10] w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  {s.kind && <p className="text-sm font-bold text-[#2f62c8]">{s.kind}</p>}
                  <h3 className="pixel mt-1 text-3xl text-black">{s.title}</h3>
                  <dl className="mt-3 grid gap-3 text-[16px] text-[#1a1a1a]">
                    <div><dt className="font-bold">Goal</dt><dd>{s.goal}</dd></div>
                    <div><dt className="font-bold">What I built</dt><dd>{s.built}</dd></div>
                  </dl>
                  <div className="mt-auto pt-5">
                    <a href={s.url} target="_blank" rel="noopener" data-demo={s.id} className="xp-btn xp-btn-lg xp-btn-default">
                      View live demo <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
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

/** Internal links to related service pages. */
export function RelatedLinks({ slugs, title = 'Related services' }) {
  const list = slugs.map((sl) => SERVICES.find((s) => s.slug === sl)).filter(Boolean)
  return (
    <section className="py-10" aria-labelledby="related-title">
      <div className="wrap">
        <div className="xp-panel p-5 sm:p-6">
          <h2 id="related-title" className="pixel text-3xl text-[#003399]">{title}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {list.map((s) => (
              <li key={s.id}>
                <Link to={`/services/${s.slug}`} className="xp-inset block h-full p-4 hover:bg-[#f3f7ff]">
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
