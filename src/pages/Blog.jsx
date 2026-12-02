import { Link, Navigate, useParams } from 'react-router-dom'
import { POSTS, postBySlug, linkParts } from '../data/posts.js'
import { serviceBySlug } from '../data/services.js'
import { XpWindow } from '../components/Xp.jsx'
import { PageHero, FreeCheck, RelatedLinks } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'

const niceDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function Rich({ text }) {
  return linkParts(text).map((p, i) => (typeof p === 'string' ? p : <Link key={i} to={p[1]} className="xp-link underline">{p[0]}</Link>))
}

export function BlogIndex() {
  useMeta('Blog: Websites, SEO and Product Ads', 'Plain-English articles on websites that sell, SEO, landing pages and product ads for small businesses and product brands.')
  return (
    <>
      <PageHero crumbs={[['Blog']]} win="Blog" kicker="Blog" h1="Websites that sell: notes for small businesses"
        intro="Plain-English answers to the questions clients ask me most: what a website costs, whether Instagram is enough, and how to turn visitors into enquiries." cta={false} />
      <section className="pb-10" aria-label="Articles">
        <div className="wrap grid gap-6 md:grid-cols-3">
          {POSTS.map((p) => (
            <article key={p.slug} className="xp-panel flex flex-col p-5">
              <p className="text-sm text-[#333]"><time dateTime={p.date}>{niceDate(p.date)}</time></p>
              <h2 className="pixel mt-2 text-3xl leading-tight text-[#003399]"><Link to={`/blog/${p.slug}`} className="hover:underline">{p.h1}</Link></h2>
              <p className="mt-2 flex-1 text-[16px] text-black">{p.description}</p>
              <Link to={`/blog/${p.slug}`} className="xp-btn xp-btn-lg mt-5 self-start" aria-label={`Read: ${p.h1}`}>Read the article</Link>
            </article>
          ))}
        </div>
      </section>
      <FreeCheck />
    </>
  )
}

export function BlogPost() {
  const { slug } = useParams()
  const p = postBySlug(slug)
  useMeta(p?.title, p?.description)
  if (!p) return <Navigate to="/blog" replace />
  const s = serviceBySlug(p.service)
  return (
    <>
      <PageHero crumbs={[['Blog', '/blog'], [p.h1]]} win="Article.txt" kicker={<time dateTime={p.date}>{niceDate(p.date)}</time>} h1={p.h1} cta={false} />
      <article className="pb-6">
        <div className="wrap">
          <XpWindow title={p.h1} bodyClassName="p-5 sm:p-10">
            <div className="mx-auto max-w-[68ch] text-[18px] leading-relaxed text-[#111]">
              {p.body.map(([type, c], i) => {
                if (type === 'h2') return <h2 key={i} className="pixel mt-10 text-4xl leading-tight text-[#003399]">{c}</h2>
                if (type === 'ul') return <ul key={i} className="mt-4 grid list-disc gap-2 pl-6">{c.map((li) => <li key={li}><Rich text={li} /></li>)}</ul>
                return <p key={i} className="mt-4"><Rich text={c} /></p>
              })}
              <div className="xp-inset mt-10 p-5">
                <p className="font-bold">Want this done for your business?</p>
                <p className="mt-1">See my <Link to={`/services/${s.slug}`} className="xp-link underline">{s.name.toLowerCase()} service</Link> or ask for a free website check.</p>
                <Link to="/free-website-check" className="xp-btn xp-btn-lg xp-btn-default mt-4">Get my free website check</Link>
              </div>
            </div>
          </XpWindow>
        </div>
      </article>
      <RelatedLinks slugs={[p.service, ...s.related.slice(0, 2)]} title="Services mentioned in this article" />
    </>
  )
}
