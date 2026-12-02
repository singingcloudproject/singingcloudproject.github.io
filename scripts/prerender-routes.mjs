// Runs after `vite build` (part of `npm run build`).
// GitHub Pages only knows real files, so every page (English and Russian, from src/data/routes.js) gets its own
// index.html (answers "200 OK"), with:
//  - <html lang>, title, description, canonical, hreflang links to its translation, social-share tags
//  - real text inside <div id="root"> so search engines never see an empty page (the app replaces it when it starts)
//  - structured data (JSON-LD): Organization, WebSite, ProfessionalService (with areaServed on local pages), Services,
//    BreadcrumbList, FAQPage (pages with an FAQ) and BlogPosting (articles)
// It also writes sitemap.xml, the friendly 404 page and redirect pages for old addresses, then checks every page.
import fs from 'node:fs'
import path from 'node:path'
import { OLD_SLUGS } from '../src/data/services.js'
import { ROUTES, CONTENT, PATH, HOME_META, BRAND, twins, OLD_PATHS } from '../src/data/routes.js'
import { linkParts } from '../src/data/posts.js'
import { SITE as CFG, CONTACTS, PRICES, priceText, money } from '../src/config/site.js'

const SITE = 'https://singingcloudproject.com'
const DIST = path.resolve(import.meta.dirname, '..', 'dist')
const base = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const T = (t) => `${t} · ${BRAND}`

// words the static HTML needs (the app has its own copy in src/i18n.jsx)
const L = {
  en: {
    tagline: 'Websites that sell, SEO and product ads for small businesses and product brands. Working with clients worldwide, in English and Russian.',
    nav: ['Services', 'Blog', 'Free check', 'Contact'], services: 'Services', industries: 'Industries', home: 'Home', blog: 'Blog',
    check: 'Get my free website check', message: 'Message me', checkTitle: 'Free website check: I’ll review your site and send 3 fixes',
    included: 'What’s included', related: 'Related services', problems: 'What’s costing you clients, and how I fix it', faq: 'Frequently asked questions',
    prices: 'Prices (starting from)', demos: 'Live demos', demo: 'View the luxury jewelry store live demo', ready: 'Are you ready to experience my website?',
    sub: 'I build websites that sell, and product ads that bring buyers to them.', h1: `${BRAND}: websites that sell, SEO and product ads`,
    pitchH: 'More sales and enquiries from a website that keeps selling', pitch: 'Social media is not a search engine. When people are ready to buy, they search on Google and Safari and land on websites. I build websites that rank and convert, and product ads that bring the right people to them.',
    refer: (r) => `Refer a client and get ${r}`, referP: (r) => `For every referred project that goes ahead, you get ${r}.`, fromBlog: 'From the blog',
    blogTitle: 'Blog: Websites, SEO and Product Ads', blogDesc: 'Plain-English articles on websites that sell, SEO, landing pages and product ads for small businesses and product brands.', blogH1: 'Websites that sell: notes for small businesses',
    checkPageTitle: 'Free Website Check', checkDesc: 'Send me your website and I’ll review it the way a buyer would, then send you 3 specific fixes that would bring more enquiries. Free, no obligation.',
    contactTitle: 'Contact', contactDesc: 'Start your project with Singing Cloud Project: book a free call on WhatsApp, message on Telegram, or email. The first chat is free.', contactH1: 'Ready for a website that sells?',
    contactP: 'Tell me about your business and what you want more of: orders, bookings or enquiries. The first chat is free.', send: 'Send me your website',
    workTitle: 'Work', workDesc: 'Live website demos, AI product videos, product photos and ad campaigns made by Singing Cloud Project.', workH1: 'The work',
    locale: 'en_US',
  },
  ru: {
    tagline: 'Сайты, которые продают, SEO и реклама товаров для малого бизнеса и брендов. Работаю с клиентами по всему миру на русском и английском.',
    nav: ['Услуги', 'Блог', 'Проверка', 'Контакты'], services: 'Услуги', industries: 'Отрасли', home: 'Главная', blog: 'Блог',
    check: 'Бесплатная проверка сайта', message: 'Написать мне', checkTitle: 'Бесплатная проверка сайта: я посмотрю сайт и пришлю 3 правки',
    included: 'Что входит', related: 'Похожие услуги', problems: 'Что отнимает у вас клиентов и как я это исправляю', faq: 'Частые вопросы',
    prices: 'Цены (от)', demos: 'Живые примеры', demo: 'Открыть демо ювелирного бутика', ready: 'Готовы увидеть мой сайт?',
    sub: 'Я создаю сайты, которые продают, и рекламу товаров, которая приводит на них покупателей.', h1: `${BRAND}: сайт под ключ, который продаёт, SEO и реклама товаров`,
    pitchH: 'Сайт под ключ, который приносит продажи и заявки каждый день', pitch: 'Соцсети — не поисковик. Когда человек готов купить, он ищет в Яндексе, Google или Safari и попадает на сайты. Я создаю сайты, которые находят и которые продают, и рекламу товаров, которая приводит на них нужных людей.',
    refer: (r) => `Порекомендуйте клиента и получите ${r}`, referP: (r) => `За каждый рекомендованный проект, который состоится, вы получите ${r}.`, fromBlog: 'Из блога',
    blogTitle: 'Блог о сайтах, SEO и рекламе', blogDesc: 'Простые статьи о сайтах, которые продают, SEO, лендингах и рекламе товаров для малого бизнеса.', blogH1: 'Сайты, которые продают: заметки для малого бизнеса',
    checkPageTitle: 'Бесплатная проверка сайта', checkDesc: 'Пришлите сайт, и я посмотрю на него глазами покупателя и пришлю 3 конкретные правки, которые принесут больше заявок. Бесплатно и без обязательств.',
    contactTitle: 'Контакты', contactDesc: 'Обсудите проект с Singing Cloud Project: Telegram, бесплатный звонок в WhatsApp или почта. Первая консультация бесплатно.', contactH1: 'Нужен сайт, который продаёт?',
    contactP: 'Расскажите о своём бизнесе и о том, чего хотите больше: заказов, записей или заявок. Первая консультация бесплатно.', send: 'Прислать сайт',
    locale: 'ru_RU',
  },
}

// ── page list: title, description, crumbs for every route ──
const pages = ROUTES.map((r) => {
  const l = L[r.lang], it = r.item
  const meta = {
    home: { title: HOME_META[r.lang].title, description: HOME_META[r.lang].description, priority: '1.0' },
    service: { title: T(it?.title), description: it?.description, priority: '0.9', crumb: it?.name },
    niche: { title: T(it?.title), description: it?.description, priority: '0.9', crumb: it?.name },
    blog: { title: T(l.blogTitle), description: l.blogDesc, priority: '0.7', crumb: l.blog },
    post: { title: T(it?.title), description: it?.description, priority: '0.7', crumb: it?.h1, parent: [l.blog, PATH.blog(r.lang)] },
    check: { title: T(l.checkPageTitle), description: l.checkDesc, priority: '0.8', crumb: l.checkPageTitle },
    contact: { title: T(l.contactTitle), description: l.contactDesc, priority: '0.6', crumb: l.contactTitle },
    work: { title: T(l.workTitle), description: l.workDesc, priority: '0.6', crumb: l.workTitle },
  }[r.kind]
  return { ...r, ...meta, l, C: CONTENT[r.lang] }
})

// ── structured data ──────────────────────────────────────────
const ORG = { '@id': `${SITE}/#org` }
const graphFor = (lang) => [
  {
    '@type': 'Organization', ...ORG, name: BRAND, url: `${SITE}/`, email: CFG.email,
    logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
    sameAs: CONTACTS.filter((c) => c.id !== 'whatsapp').map((c) => c.href), // profiles only: Telegram channel, YouTube
  },
  { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: BRAND, inLanguage: ['en', 'ru'], publisher: ORG },
  {
    '@type': 'ProfessionalService', '@id': `${SITE}/#business`, name: BRAND, url: `${SITE}/`, image: `${SITE}/og-image.jpg`,
    logo: `${SITE}/icon-512.png`, email: CFG.email, areaServed: 'Worldwide', description: L.en.tagline, knowsLanguage: ['en', 'ru'],
    priceRange: '$100+', parentOrganization: ORG,
  },
  ...CONTENT[lang].SERVICES.map((s) => ({
    '@type': 'Service', '@id': `${SITE}${PATH.service(lang, s.slug)}#service`, name: s.name, serviceType: s.keyword, inLanguage: lang,
    description: s.description, url: `${SITE}${PATH.service(lang, s.slug)}`, provider: { '@id': `${SITE}/#business` }, areaServed: 'Worldwide',
  })),
]
function areaServed(a) {
  if (a.countries) return a.countries.map((name) => ({ '@type': 'Country', name }))
  const country = { '@type': 'Country', name: a.country }
  return [a.city, ...(a.more || [])].map((name) => ({ '@type': 'City', name, containedInPlace: country }))
}
function jsonLd(p) {
  const graph = graphFor(p.lang)
  if (p.crumb) {
    const trail = [[p.l.home, PATH.home(p.lang)], ...(p.parent ? [p.parent] : []), [p.crumb, p.path]]
    graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${r}` })) })
  }
  const faqs = p.kind === 'home' ? p.C.HOME_FAQS : p.item?.faqs
  if (faqs) graph.push({ '@type': 'FAQPage', '@id': `${SITE}${p.path}#faq`, inLanguage: p.lang, mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
  if (p.kind === 'niche' && p.item.area) {
    const cur = p.item.currency
    graph.push({
      '@type': 'ProfessionalService', '@id': `${SITE}${p.path}#local`, name: `${BRAND} · ${p.item.name}`, url: `${SITE}${p.path}`, inLanguage: p.lang,
      image: `${SITE}/og-image.jpg`, email: CFG.email, knowsLanguage: ['en', 'ru'], parentOrganization: ORG, description: p.description,
      areaServed: areaServed(p.item.area), currenciesAccepted: `USD${cur ? `, ${cur}` : ''}`,
      priceRange: `${priceText('ads', 'en').main.replace('from ', '')}+${cur ? ` (${priceText('ads', 'en', cur).local}+)` : ''}`,
    })
  }
  if (p.kind === 'post') {
    graph.push({
      '@type': 'BlogPosting', '@id': `${SITE}${p.path}#article`, headline: p.item.h1, description: p.description, datePublished: p.item.date, dateModified: p.item.date,
      mainEntityOfPage: `${SITE}${p.path}`, image: `${SITE}/og-image.jpg`, inLanguage: p.lang, author: ORG, publisher: ORG,
    })
  }
  // "<" escaped so nothing inside can close the script tag
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`
}

// ── crawlable page text (also the no-JavaScript version of the site) ──
const contactList = (l) => `<ul class="ssr-list">${CONTACTS.map((c) => `<li><a href="${esc(c.href)}" rel="noopener">${esc(c.label)}: ${esc(c.handle)}</a></li>`).join('')}<li><a href="mailto:${esc(CFG.email)}">Email: ${esc(CFG.email)}</a></li></ul>`
const rich = (t) => linkParts(t).map((x) => (typeof x === 'string' ? esc(x) : `<a href="${esc(x[1])}">${esc(x[0])}</a>`)).join('')
const bullets = (items) => `<ul class="ssr-list">${items.map((d) => `<li>${rich(d)}</li>`).join('')}</ul>`
const links = (list) => `<ul class="ssr-list">${list.map(([label, href]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul>`
const svcLinks = (p, slugs) => links(slugs.map((sl) => p.C.SERVICES.find((s) => s.slug === sl)).filter(Boolean).map((s) => [s.name, PATH.service(p.lang, s.slug)]))
// Russian pages also show the launch offer and how to pay (no card numbers anywhere on the site)
const ruOffer = () => `<p><b>Стартовая цена для первых ${CFG.launchOffer.clients} клиентов:</b> сайт под ключ за ${money(CFG.launchOffer.usd, 'USD', 'ru')} (≈ ${money(CFG.launchOffer.usd, 'RUB', 'ru')}) вместо $500 в обмен на честный отзыв о работе.</p>`
const ruPay = '<p>Оплата в рублях переводом на карту российского банка. Реквизиты я пришлю после согласования проекта; номер карты на сайте не публикуется.</p>'
const priceList = (p, keys, cur) => `<h2>${esc(p.l.prices)}</h2>${p.lang === 'ru' ? ruOffer() : ''}<ul class="ssr-list">${keys.map((k) => { const pr = priceText(k, p.lang, cur); return `<li>${esc(PRICES[k].label[p.lang])}: <b>${esc(pr.main)}</b>${pr.local ? ` (${esc(pr.local)})` : ''}</li>` }).join('')}</ul>${p.lang === 'ru' ? ruPay : ''}`
const faqHtml = (p, faqs) => `<h2>${esc(p.l.faq)}</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`
const cta = (p, label) => `<p class="ssr-actions"><a class="xp-btn xp-btn-lg xp-btn-default" href="${PATH.check(p.lang)}">${esc(label || p.l.check)}</a> <a class="xp-btn xp-btn-lg" href="${PATH.contact(p.lang)}">${esc(p.l.message)}</a></p>`
const crumbs = (p) => `<nav aria-label="Breadcrumb" class="ssr-crumbs"><a href="${PATH.home(p.lang)}">${esc(p.l.home)}</a> › ${p.parent ? `<a href="${p.parent[1]}">${esc(p.parent[0])}</a> › ` : ''}<span aria-current="page">${esc(p.crumb)}</span></nav>`
const demoHtml = (p) => `<h2>${esc(p.l.demos)}</h2><p><a href="https://singingcloudproject.com/jewelry-store-demo/" rel="noopener">${esc(p.l.demo)}</a></p>`
const industryLinks = (p) => `<h2>${esc(p.l.industries)}</h2>${links(p.C.NICHES.filter((n) => n.kind === 'industry').map((n) => [n.name, PATH.niche(p.lang, n.slug)]))}`

function body(p) {
  const { l, C, lang } = p
  const navHrefs = [`${PATH.home(lang)}#services`, PATH.blog(lang), PATH.check(lang), PATH.contact(lang)]
  const head = `<header class="xp-header ssr-bar"><div class="wrap ssr-row"><a href="${PATH.home(lang)}" class="xp-brand">${BRAND}</a><nav aria-label="Main" class="ssr-nav">${l.nav.map((n, i) => `<a href="${navHrefs[i]}">${esc(n)}</a>`).join('')}</nav></div></header>`
  const foot = `<footer class="xp-footer ssr-foot"><div class="wrap"><p><b>${BRAND}</b>: ${esc(l.tagline)}</p>`
    + `<h2>${esc(l.services)}</h2>${svcLinks(p, C.SERVICES.map((s) => s.slug))}${industryLinks(p)}`
    + links(C.NICHES.filter((n) => n.kind !== 'industry').map((n) => [n.title, PATH.niche(lang, n.slug)])) + contactList(l) + `</div></footer>`
  let main
  if (p.kind === 'home') {
    main = `<section class="ssr-hero hero-h" aria-label="${BRAND}">`
      + `<img src="/media/hero360/wallpaper.webp" width="2000" height="1537" alt="" fetchpriority="high" class="ssr-bg" />`
      + `<div class="xp-window ssr-dialog"><div class="xp-titlebar"><span class="xp-title">SingingCloud.exe</span></div><div class="xp-body ssr-dialog-body">`
      // same message as the app's dialog (and at least as big), so the swap to the app isn't a later "main content" paint
      + `<h1 class="sr-only">${esc(l.h1)}</h1><p class="ssr-ask">${esc(l.ready)}</p><p>${esc(l.sub)}</p>`
      + cta(p) + `</div></div></section>`
      + `<section id="services" class="wrap ssr-section"><h2>${esc(l.pitchH)}</h2><p>${esc(l.pitch)}</p>`
      + C.SERVICES.map((s) => `<article class="ssr-card"><h3><a href="${PATH.service(lang, s.slug)}">${esc(s.name)}</a></h3><p><b>${esc(s.headline)}</b></p><p>${esc(s.intro)}</p></article>`).join('')
      + demoHtml(p) + industryLinks(p) + priceList(p, Object.keys(PRICES)) + faqHtml(p, C.HOME_FAQS) + `<h2>${esc(l.checkTitle)}</h2>${cta(p)}`
      + `<h2>${esc(l.refer(CFG.referralReward[lang]))}</h2><p>${esc(l.referP(CFG.referralReward[lang]))}</p>`
      + `<h2>${esc(l.fromBlog)}</h2>${links(C.POSTS.map((x) => [x.h1, PATH.post(lang, x.slug)]))}</section>`
  } else if (p.kind === 'service') {
    const s = p.item
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<p class="kicker">${esc(s.kicker)}</p><h1>${esc(s.h1)}</h1><p><b>${esc(s.headline)}</b></p><p>${esc(s.intro)}</p>${cta(p, s.cta)}`
      + `<h2>${esc(l.included)}</h2>${bullets(s.does)}${s.id === 'ads' ? '' : demoHtml(p)}${priceList(p, s.prices)}${faqHtml(p, s.faqs)}<h2>${esc(l.checkTitle)}</h2>${cta(p)}<h2>${esc(l.related)}</h2>${svcLinks(p, s.related)}</div>`
  } else if (p.kind === 'niche') {
    const n = p.item
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<p class="kicker">${esc(n.kicker)}</p><h1>${esc(n.h1)}</h1><p>${esc(n.intro)}</p>${cta(p, n.cta)}`
      + `<h2>${esc(l.problems)}</h2>${n.problems.map(([a, b]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p>`).join('')}`
      + demoHtml(p) + priceList(p, n.prices, n.currency) + faqHtml(p, n.faqs) + `<h2>${esc(l.checkTitle)}</h2>${cta(p)}<h2>${esc(l.related)}</h2>${svcLinks(p, n.services)}`
      + (n.kind === 'industry' ? industryLinks(p) : '') + `</div>`
  } else if (p.kind === 'post') {
    const x = p.item
    main = `<article class="wrap ssr-section ssr-top">${crumbs(p)}<p><time datetime="${x.date}">${x.date}</time></p><h1>${esc(x.h1)}</h1>`
      + x.body.map(([t, c]) => (t === 'h2' ? `<h2>${esc(c)}</h2>` : t === 'ul' ? bullets(c) : `<p>${rich(c)}</p>`)).join('') + cta(p) + `</article>`
  } else if (p.kind === 'blog') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>${esc(l.blogH1)}</h1>${C.POSTS.map((x) => `<article class="ssr-card"><h2><a href="${PATH.post(lang, x.slug)}">${esc(x.h1)}</a></h2><p>${esc(x.description)}</p></article>`).join('')}</div>`
  } else if (p.kind === 'check') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>${esc(l.checkTitle)}</h1><p>${esc(p.description)}</p><p><a href="${PATH.contact(lang)}">${esc(l.send)}</a></p></div>`
  } else if (p.kind === 'work') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>${esc(l.workH1)}</h1><p>${esc(p.description)}</p>${demoHtml(p)}${svcLinks(p, ['product-ads', 'website-design-services'])}</div>`
  } else if (p.kind === 'contact') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>${esc(l.contactH1)}</h1><p>${esc(l.contactP)}</p>${contactList(l)}</div>`
  } else {
    main = `<div class="wrap ssr-section ssr-top"><h1>This cloud drifted away.</h1><p>The page you’re looking for isn’t here. Try one of these instead:</p>${links([['Home', '/'], ...C.SERVICES.map((s) => [s.name, PATH.service('en', s.slug)]), ['Blog', '/blog/'], ['Contact', '/contact/'], ['Русская версия', '/ru/']])}</div>`
  }
  return `<div class="ssr">${head}<main id="main">${main}</main>${foot}</div>`
}

function page(p) {
  const t = esc(p.title), d = esc(p.description), url = `${SITE}${p.path}`
  const alts = p.path ? twins(p) : []
  const hreflang = alts.length > 1
    ? [...alts.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${SITE}${a.path}" />`), `<link rel="alternate" hreflang="x-default" href="${SITE}${alts.find((a) => a.lang === 'en').path}" />`].join('\n    ')
    : ''
  let html = base
    .replace('<html lang="en">', `<html lang="${p.lang}">`)
    .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="content-language" content="${p.lang}" />`) // Bing reads this more than hreflang
    .replace(/<title>.*?<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />${hreflang ? `\n    ${hreflang}` : ''}`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace('<meta property="og:locale" content="en_US" />', `<meta property="og:locale" content="${p.l.locale}" />`)
    .replace('<div id="root"></div>', () => `<div id="root">${body(p)}</div>`)
    .replace('</head>', () => `  ${jsonLd(p)}\n  </head>`)
  // only the home pages show the wallpaper, so only they download it first
  if (p.kind !== 'home') html = html.replace(/\s*<link rel="preload" href="\/media\/hero360\/wallpaper\.webp"[^>]*>/, '')
  if (p.kind === 'post') html = html.replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="article" />')
  if (!(p.kind === 'home' && p.lang === 'en')) { // the English home page keeps its "Are you ready…?" share text
    html = html
      .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`)
      .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${t}" />`)
      .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`)
      .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${d}" />`)
  }
  return html
}

for (const p of pages) {
  const dir = path.join(DIST, p.path)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), page(p))
}

// old addresses: a tiny page that sends visitors (and Google) to the new one
for (const [old, slug] of Object.entries(OLD_SLUGS)) {
  const to = `${SITE}${PATH.service('en', slug)}`
  const dir = path.join(DIST, 'services', old)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>This page has moved: <a href="${to}">${to}</a></p></body></html>`)
}

for (const [from, to] of Object.entries(OLD_PATHS)) {
  const dir = path.join(DIST, from)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${SITE}${to}"></head><body><p><a href="${SITE}${to}">${SITE}${to}</a></p></body></html>`)
}

// unknown addresses: GitHub Pages answers "404 Not Found" with this page; kept out of search results
const p404 = { lang: 'en', kind: '404', path: '', title: `Page not found · ${BRAND}`, description: 'This page drifted away. Find websites that sell, SEO and product ads by Singing Cloud Project.', l: L.en, C: CONTENT.en }
fs.writeFileSync(path.join(DIST, '404.html'), page(p404)
  .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
  .replace(/\s*<link rel="canonical" href="[^"]*" \/>/, ''))

// sitemap with hreflang alternates (Google and Yandex both read xhtml:link)
const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${
    pages.map((p) => {
      const alts = twins(p)
      const x = alts.length > 1 ? alts.map((a) => `\n    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${SITE}${a.path}" />`).join('') : ''
      return `  <url><loc>${SITE}${p.path}</loc><lastmod>${p.item?.date || today}</lastmod><priority>${p.priority}</priority>${x}\n  </url>`
    }).join('\n')
  }\n</urlset>\n`)

// self-check: canonical, exactly one H1 (with the keyword on service and landing pages), valid JSON-LD, short title and
// description, unique titles, right <html lang>, hreflang both ways, no automation leftovers, no Persian script,
// and every internal link points at a real page
const routes = new Set(pages.map((p) => p.path))
const seen = new Set()
for (const p of pages) {
  const html = fs.readFileSync(path.join(DIST, p.path, 'index.html'), 'utf8')
  const fail = (m) => { throw new Error(`${p.path}: ${m}`) }
  if (!html.includes(`<link rel="canonical" href="${SITE}${p.path}" />`)) fail('canonical missing')
  if (!html.includes(`<html lang="${p.lang}">`)) fail('wrong <html lang>')
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('needs exactly one <h1>')
  if (p.item?.keyword && !p.item.h1.toLowerCase().includes(p.item.keyword.toLowerCase())) fail(`H1 must contain "${p.item.keyword}"`)
  if (p.title.length > 60) fail(`title is ${p.title.length} characters (max 60)`)
  if (p.description.length > 155) fail(`description is ${p.description.length} characters (max 155)`)
  if (seen.has(p.title)) fail('title used twice'); seen.add(p.title)
  if (/automation|chatbot|n8n|ai assistant|автоматизац|чат-бот/i.test(html)) fail('mentions automation / AI assistants')
  if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(html)) fail('contains Arabic/Persian script')
  if (/noindex/.test(html)) fail('has noindex')
  for (const a of twins(p)) if (a.path !== p.path &&!html.includes(`hreflang="${a.lang}" href="${SITE}${a.path}"`)) fail(`hreflang to ${a.path} missing`)
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const r = href.endsWith('/') ? href : `${href}/`
    if (!routes.has(r) && !fs.existsSync(path.join(DIST, href))) fail(`dead link ${href}`)
  }
}
const n = (lang) => pages.filter((p) => p.lang === lang).length
console.log(`Pages: ${pages.length} (${n('en')} English, ${n('ru')} Russian) + sitemap.xml + 404.html + ${Object.keys(OLD_SLUGS).length} redirects`)
