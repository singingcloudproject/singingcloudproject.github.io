import { Link } from 'react-router-dom'
import { linkParts } from '../data/posts.js'
import { XpWindow } from '../components/Xp.jsx'
import { PageHero, FreeCheck, RelatedLinks } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'
import { useI18n } from '../i18n.jsx'

const niceDate = (d, locale) => new Date(`${d}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })

function Rich({ text }) {
  return linkParts(text).map((x, i) => (typeof x === 'string' ? x : <Link key={i} to={x[1]} className="xp-link underline">{x[0]}</Link>))
}

export function BlogIndex() {
  const { t, c, p } = useI18n()
  useMeta(t.blog.title, t.blog.desc)
  return (
    <>
      <PageHero crumbs={[[t.crumbs.blog]]} win="Blog" kicker={t.crumbs.blog} h1={t.blog.h1} intro={t.blog.intro} cta={false} />
      <section className="pb-10" aria-label={t.crumbs.blog}>
        <div className="wrap grid gap-6 md:grid-cols-3">
          {c.POSTS.map((x) => (
            <article key={x.slug} className="xp-panel flex flex-col p-5">
              <p className="text-sm text-[#333]"><time dateTime={x.date}>{niceDate(x.date, t.blog.date)}</time></p>
              <h2 className="pixel mt-2 text-3xl leading-tight text-[#003399]"><Link to={p.post(x.slug)} className="hover:underline">{x.h1}</Link></h2>
              <p className="mt-2 flex-1 text-[16px] text-black">{x.description}</p>
              <Link to={p.post(x.slug)} className="xp-btn xp-btn-lg mt-5 self-start" aria-label={`${t.blog.readAria} ${x.h1}`}>{t.blog.read}</Link>
            </article>
          ))}
        </div>
      </section>
      <FreeCheck />
    </>
  )
}

export function BlogPost({ item: x }) {
  const { t, c, p } = useI18n()
  useMeta(x.title, x.description)
  const s = c.SERVICES.find((sv) => sv.slug === x.service)
  return (
    <>
      <PageHero crumbs={[[t.crumbs.blog, p.blog()], [x.h1]]} win="Article.txt" kicker={<time dateTime={x.date}>{niceDate(x.date, t.blog.date)}</time>} h1={x.h1} cta={false} />
      <article className="pb-6">
        <div className="wrap">
          <XpWindow title={x.h1} bodyClassName="p-5 sm:p-10">
            <div className="mx-auto max-w-[68ch] text-[18px] leading-relaxed text-[#111]">
              {x.body.map(([type, b], i) => {
                if (type === 'h2') return <h2 key={i} className="pixel mt-10 text-4xl leading-tight text-[#003399]">{b}</h2>
                if (type === 'ul') return <ul key={i} className="mt-4 grid list-disc gap-2 pl-6">{b.map((li) => <li key={li}><Rich text={li} /></li>)}</ul>
                return <p key={i} className="mt-4"><Rich text={b} /></p>
              })}
              <div className="xp-inset mt-10 p-5">
                <p className="font-bold">{t.blog.want}</p>
                <p className="mt-1"><Link to={p.service(s.slug)} className="xp-link underline">{t.blog.see(s.name)}</Link></p>
                <Link to={p.check()} className="xp-btn xp-btn-lg xp-btn-default mt-4">{t.cta.check}</Link>
              </div>
            </div>
          </XpWindow>
        </div>
      </article>
      <RelatedLinks slugs={[x.service, ...s.related.slice(0, 2)]} title={t.related.inPost} />
    </>
  )
}
