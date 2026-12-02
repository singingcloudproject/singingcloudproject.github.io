// Runs after `vite build` (part of `npm run build`).
// GitHub Pages only knows real files, so every page gets its own index.html (answers "200 OK"), with:
//  - its own title, description, canonical address and social-share tags
//  - real text inside <div id="root"> (headline, services, FAQ, prices, contact) so search engines never see an empty page;
//    the app replaces it as soon as it starts, and visitors without JavaScript keep a readable static page
//  - structured data (JSON-LD): Organization, WebSite, ProfessionalService, Services, BreadcrumbList,
//    FAQPage (pages with an FAQ), LocalBusiness (Yerevan page), BlogPosting (articles)
// It also writes sitemap.xml, the friendly 404 page and redirect pages for old addresses.
import fs from 'node:fs'
import path from 'node:path'
import { SERVICES, HOME_FAQS, OLD_SLUGS } from '../src/data/services.js'
import { NICHES } from '../src/data/niches.js'
import { POSTS, linkParts } from '../src/data/posts.js'
import { SITE as CFG, CONTACTS, PRICES } from '../src/config/site.js'

const SITE = 'https://singingcloudproject.com'
const DIST = path.resolve(import.meta.dirname, '..', 'dist')
const base = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const NAME = 'Singing Cloud Project'
const TAGLINE = 'Websites that sell, SEO and product ads for small businesses and product brands.'
const HOME_TITLE = `Websites That Sell & Product Ads · ${NAME}`
const HOME_DESC = 'Websites that rank on Google and turn visitors into enquiries, plus product ads: AI product photos, videos and storyboards. Free website check.'
const T = (t) => `${t} · ${NAME}`

const pages = [
  { route: '/', title: HOME_TITLE, description: HOME_DESC, priority: '1.0', kind: 'home', faqs: HOME_FAQS },
  ...SERVICES.map((s) => ({ route: `/services/${s.slug}/`, title: T(s.title), description: s.description, priority: '0.9', kind: 'service', s, crumb: s.name, faqs: s.faqs, keyword: s.keyword, h1: s.h1 })),
  ...NICHES.map((n) => ({ route: `/${n.slug}/`, title: T(n.title), description: n.description, priority: '0.9', kind: 'niche', n, crumb: n.name, faqs: n.faqs, h1: n.h1 })),
  { route: '/free-website-check/', title: T('Free Website Check'), description: 'Send me your website and I’ll review it the way a buyer would, then send you 3 specific fixes that would bring more enquiries. Free, no obligation.', priority: '0.8', kind: 'check', crumb: 'Free website check' },
  { route: '/blog/', title: T('Blog: Websites, SEO and Product Ads'), description: 'Plain-English articles on websites that sell, SEO, landing pages and product ads for small businesses and product brands.', priority: '0.7', kind: 'blog', crumb: 'Blog' },
  ...POSTS.map((p) => ({ route: `/blog/${p.slug}/`, title: T(p.title), description: p.description, priority: '0.7', kind: 'post', p, crumb: p.h1, parent: ['Blog', '/blog/'], h1: p.h1 })),
  { route: '/work/', title: T('Work'), description: 'Live website demos, AI product videos, product photos and ad campaigns made by Singing Cloud Project.', priority: '0.7', kind: 'work', crumb: 'Work' },
  { route: '/contact/', title: T('Contact'), description: 'Start your project with Singing Cloud Project: send a message, write on Instagram or Telegram, or email. The first chat is free.', priority: '0.6', kind: 'contact', crumb: 'Contact' },
]

// ── structured data ──────────────────────────────────────────
const ORG = { '@id': `${SITE}/#org` }
const graphBase = [
  {
    '@type': 'Organization', ...ORG, name: NAME, url: `${SITE}/`, email: CFG.email,
    logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
    sameAs: CONTACTS.map((c) => c.href),
  },
  { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: NAME, inLanguage: 'en', publisher: ORG },
  {
    '@type': 'ProfessionalService', '@id': `${SITE}/#business`, name: NAME, url: `${SITE}/`, image: `${SITE}/og-image.jpg`,
    logo: `${SITE}/icon-512.png`, email: CFG.email, areaServed: 'Worldwide', description: TAGLINE, knowsLanguage: ['en', 'ru'],
    priceRange: `${PRICES.ads.value.replace('from ', '')}+`, parentOrganization: ORG,
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Services',
      itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': `${SITE}/services/${s.slug}/#service` } })),
    },
  },
  ...SERVICES.map((s) => ({
    '@type': 'Service', '@id': `${SITE}/services/${s.slug}/#service`, name: s.name, serviceType: s.keyword,
    description: s.description, url: `${SITE}/services/${s.slug}/`, provider: ORG, areaServed: 'Worldwide',
  })),
]
const faqLd = (faqs) => ({
  '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})
function jsonLd(p) {
  const graph = [...graphBase]
  if (p.crumb) {
    const trail = [['Home', '/'], ...(p.parent ? [p.parent] : []), [p.crumb, p.route]]
    graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${r}` })) })
  }
  if (p.faqs) graph.push({ ...faqLd(p.faqs), '@id': `${SITE}${p.route}#faq` })
  if (p.n?.local) {
    graph.push({
      '@type': 'LocalBusiness', '@id': `${SITE}${p.route}#local`, name: `${NAME}: website design in ${p.n.local.city}`, url: `${SITE}${p.route}`,
      image: `${SITE}/og-image.jpg`, email: CFG.email, knowsLanguage: ['en', 'ru'], parentOrganization: ORG, description: p.description,
      areaServed: { '@type': 'City', name: p.n.local.city, containedInPlace: { '@type': 'Country', name: p.n.local.country } },
    })
  }
  if (p.p) {
    graph.push({
      '@type': 'BlogPosting', '@id': `${SITE}${p.route}#article`, headline: p.p.h1, description: p.description, datePublished: p.p.date, dateModified: p.p.date,
      mainEntityOfPage: `${SITE}${p.route}`, image: `${SITE}/og-image.jpg`, inLanguage: 'en', author: ORG, publisher: ORG,
    })
  }
  // "<" escaped so nothing inside can close the script tag
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`
}

// ── crawlable page text (also the no-JavaScript version of the site) ──
const contactList = () => `<ul class="ssr-list">${CONTACTS.map((c) => `<li><a href="${esc(c.href)}" rel="noopener">${esc(c.label)}: ${esc(c.handle)}</a></li>`).join('')}<li><a href="mailto:${esc(CFG.email)}">Email: ${esc(CFG.email)}</a></li></ul>`
const bullets = (items) => `<ul class="ssr-list">${items.map((d) => `<li>${rich(d)}</li>`).join('')}</ul>`
const rich = (t) => linkParts(t).map((x) => (typeof x === 'string' ? esc(x) : `<a href="${esc(x[1])}">${esc(x[0])}</a>`)).join('')
const links = (list) => `<ul class="ssr-list">${list.map(([label, href]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul>`
const svcLinks = (slugs) => links(slugs.map((sl) => SERVICES.find((s) => s.slug === sl)).filter(Boolean).map((s) => [s.name, `/services/${s.slug}/`]))
const priceList = (keys) => `<h2>Prices (starting from, USD)</h2><ul class="ssr-list">${keys.map((k) => `<li>${esc(PRICES[k].label)}: <b>${esc(PRICES[k].value)}</b>${PRICES[k].note ? ` (${esc(PRICES[k].note)})` : ''}</li>`).join('')}</ul>`
const faqHtml = (faqs) => `<h2>Frequently asked questions</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`
const cta = (label = 'Get my free website check') => `<p class="ssr-actions"><a class="xp-btn xp-btn-lg xp-btn-default" href="/free-website-check/">${esc(label)}</a> <a class="xp-btn xp-btn-lg" href="/contact/">Message me</a></p>`
const crumbs = (p) => `<nav aria-label="Breadcrumb" class="ssr-crumbs"><a href="/">Home</a> › ${p.parent ? `<a href="${p.parent[1]}">${esc(p.parent[0])}</a> › ` : ''}<span aria-current="page">${esc(p.crumb)}</span></nav>`
const demoHtml = () => '<h2>Live demos</h2><p><a href="https://singingcloudproject.com/jewelry-store-demo/" rel="noopener">View the luxury jewelry store live demo</a></p>'
const CHECK = 'Free website check: I’ll review your site and send 3 fixes'

function body(p) {
  const head = `<header class="xp-header ssr-bar"><div class="wrap ssr-row"><a href="/" class="xp-brand">${NAME}</a><nav aria-label="Main" class="ssr-nav"><a href="/#services">Services</a><a href="/blog/">Blog</a><a href="/free-website-check/">Free check</a><a href="/contact/">Contact</a></nav></div></header>`
  const foot = `<footer class="xp-footer ssr-foot"><div class="wrap"><p><b>${NAME}</b>: ${esc(TAGLINE)} Working with clients worldwide, in English and Russian.</p>`
    + `<h2>Services</h2>${svcLinks(SERVICES.map((s) => s.slug))}<h2>Who it’s for</h2>${links(NICHES.map((n) => [n.title, `/${n.slug}/`]))}${contactList()}</div></footer>`
  let main
  if (p.kind === 'home') {
    main = `<section class="ssr-hero hero-h" aria-label="Welcome to ${NAME}">`
      + `<img src="/media/hero360/wallpaper.webp" width="2000" height="1537" alt="" fetchpriority="high" class="ssr-bg" />`
      + `<div class="xp-window ssr-dialog"><div class="xp-titlebar"><span class="xp-title">SingingCloud.exe</span></div><div class="xp-body ssr-dialog-body">`
      // same message as the app's dialog (and at least as big), so the swap to the app isn't a later "main content" paint
      + `<h1 class="sr-only">${NAME}: websites that sell, SEO and product ads</h1>`
      + `<p class="ssr-ask">Are you ready to experience my website?</p>`
      + `<p>I build websites that sell, and product ads that bring buyers to them.</p>`
      + cta() + `</div></div></section>`
      + `<section id="services" class="wrap ssr-section"><h2>More sales and enquiries from a website that keeps selling</h2>`
      + `<p>Social media is not a search engine. When people are ready to buy, they search on Google and Safari and land on websites. I build websites that rank and convert, and product ads that bring the right people to them.</p>`
      + SERVICES.map((s) => `<article class="ssr-card"><h3><a href="/services/${s.slug}/">${esc(s.name)}</a></h3><p><b>${esc(s.headline)}</b></p><p>${esc(s.intro)}</p></article>`).join('')
      + demoHtml() + priceList(Object.keys(PRICES)) + faqHtml(HOME_FAQS) + `<h2>${esc(CHECK)}</h2>${cta()}`
      + `<h2>Refer a client and get ${esc(CFG.referralReward)}</h2><p>For every referred project that goes ahead, you get ${esc(CFG.referralReward)}.</p>`
      + `<h2>From the blog</h2>${links(POSTS.map((x) => [x.h1, `/blog/${x.slug}/`]))}</section>`
  } else if (p.kind === 'service') {
    const s = p.s
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<p class="kicker">${esc(s.kicker)}</p><h1>${esc(s.h1)}</h1><p><b>${esc(s.headline)}</b></p><p>${esc(s.intro)}</p>${cta(s.cta)}`
      + `<h2>What’s included</h2>${bullets(s.does)}${s.id === 'ads' ? '' : demoHtml()}${priceList(s.prices)}${faqHtml(s.faqs)}<h2>${esc(CHECK)}</h2>${cta()}<h2>Related services</h2>${svcLinks(s.related)}</div>`
  } else if (p.kind === 'niche') {
    const n = p.n
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<p class="kicker">${esc(n.kicker)}</p><h1>${esc(n.h1)}</h1><p>${esc(n.intro)}</p>${cta(n.cta)}`
      + `<h2>What’s costing you clients, and how I fix it</h2>${n.problems.map(([a, b]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p>`).join('')}`
      + demoHtml() + priceList(n.prices) + faqHtml(n.faqs) + `<h2>${esc(CHECK)}</h2>${cta()}<h2>Related services</h2>${svcLinks(n.services)}</div>`
  } else if (p.kind === 'post') {
    const x = p.p
    main = `<article class="wrap ssr-section ssr-top">${crumbs(p)}<p><time datetime="${x.date}">${x.date}</time></p><h1>${esc(x.h1)}</h1>`
      + x.body.map(([t, c]) => (t === 'h2' ? `<h2>${esc(c)}</h2>` : t === 'ul' ? bullets(c) : `<p>${rich(c)}</p>`)).join('') + cta() + `</article>`
  } else if (p.kind === 'blog') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>Websites that sell: notes for small businesses</h1>${POSTS.map((x) => `<article class="ssr-card"><h2><a href="/blog/${x.slug}/">${esc(x.h1)}</a></h2><p>${esc(x.description)}</p></article>`).join('')}</div>`
  } else if (p.kind === 'check') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>${esc(CHECK)}</h1><p>${esc(p.description)}</p><p><a href="/contact/">Send me your website</a></p></div>`
  } else if (p.kind === 'work') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>The work</h1><p>${esc(p.description)}</p>${demoHtml()}${svcLinks(['product-ads', 'website-design-services'])}</div>`
  } else if (p.kind === 'contact') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>Ready for a website that sells?</h1><p>Tell me about your business and what you want more of: orders, bookings or enquiries. The first chat is free.</p>${contactList()}</div>`
  } else {
    main = `<div class="wrap ssr-section ssr-top"><h1>This cloud drifted away.</h1><p>The page you’re looking for isn’t here. Try one of these instead:</p>${links([['Home', '/'], ...SERVICES.map((s) => [s.name, `/services/${s.slug}/`]), ['Blog', '/blog/'], ['Contact', '/contact/']])}</div>`
  }
  return `<div class="ssr">${head}<main id="main">${main}</main>${foot}</div>`
}

function page(p) {
  const t = esc(p.title), d = esc(p.description), url = `${SITE}${p.route}`
  let html = base
    .replace(/<title>.*?<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace('<div id="root"></div>', () => `<div id="root">${body(p)}</div>`)
    .replace('</head>', () => `  ${jsonLd(p)}\n  </head>`)
  // only the home page shows the wallpaper, so only it downloads it first
  if (p.kind !== 'home') html = html.replace(/\s*<link rel="preload" href="\/media\/hero360\/wallpaper\.webp"[^>]*>/, '')
  if (p.kind === 'post') html = html.replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="article" />')
  if (p.kind !== 'home') { // the home page keeps its "Are you ready…?" share text
    html = html
      .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`)
      .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${t}" />`)
      .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`)
      .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${d}" />`)
  }
  return html
}

for (const p of pages) {
  const dir = path.join(DIST, p.route)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), page(p))
}

// old addresses: a tiny page that sends visitors (and Google) to the new one
for (const [old, slug] of Object.entries(OLD_SLUGS)) {
  const to = `${SITE}/services/${slug}/`
  const dir = path.join(DIST, 'services', old)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>This page has moved: <a href="${to}">${to}</a></p></body></html>`)
}

// unknown addresses: GitHub Pages answers "404 Not Found" with this page; kept out of search results
fs.writeFileSync(path.join(DIST, '404.html'), page({ route: '/', kind: '404', title: `Page not found · ${NAME}`, description: 'This page drifted away. Find websites that sell, SEO and product ads by Singing Cloud Project.' })
  .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
  .replace(/\s*<link rel="canonical" href="[^"]*" \/>/, ''))

const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    pages.map((p) => `  <url><loc>${SITE}${p.route}</loc><lastmod>${p.p?.date || today}</lastmod><priority>${p.priority}</priority></url>`).join('\n')
  }\n</urlset>\n`)

// self-check: canonical, exactly one H1 (with the keyword on service pages), valid JSON-LD, short title and description,
// unique titles, no automation leftovers, and every internal link points at a real page
const routes = new Set(pages.map((p) => p.route))
const seen = new Set()
for (const p of pages) {
  const html = fs.readFileSync(path.join(DIST, p.route, 'index.html'), 'utf8')
  const fail = (m) => { throw new Error(`${p.route}: ${m}`) }
  if (!html.includes(`<link rel="canonical" href="${SITE}${p.route}" />`)) fail('canonical missing')
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('needs exactly one <h1>')
  if (p.keyword && !p.h1.toLowerCase().includes(p.keyword.toLowerCase())) fail(`H1 must contain "${p.keyword}"`)
  if (p.title.length > 60) fail(`title is ${p.title.length} characters (max 60)`)
  if (p.description.length > 155) fail(`description is ${p.description.length} characters (max 155)`)
  if (seen.has(p.title)) fail('title used twice'); seen.add(p.title)
  if (/automation|chatbot|n8n|ai assistant/i.test(html)) fail('mentions automation / AI assistants')
  if (/noindex/.test(html)) fail('has noindex')
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const r = href.endsWith('/') ? href : `${href}/`
    if (!routes.has(r) && !fs.existsSync(path.join(DIST, href))) fail(`dead link ${href}`)
  }
}
console.log(`Pages (${pages.length}): ${pages.map((p) => p.route).join(', ')} + sitemap.xml + 404.html + ${Object.keys(OLD_SLUGS).length} redirects`)
