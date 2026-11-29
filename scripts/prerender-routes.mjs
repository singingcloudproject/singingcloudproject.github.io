// Runs after `vite build` (part of `npm run build`).
// GitHub Pages only knows real files, so every page gets its own index.html (answers "200 OK"), with:
//  - its own title, description, canonical address and social-share tags
//  - real text inside <div id="root"> (headline, services, contact) so search engines never see an empty page;
//    the 360° app replaces it as soon as it starts, and visitors without JavaScript keep a good-looking static page
//  - structured data (JSON-LD): Organization, WebSite, ProfessionalService, Services, plus BreadcrumbList on inner pages
// It also writes sitemap.xml and the friendly 404 page.
import fs from 'node:fs'
import path from 'node:path'
import { SERVICES } from '../src/data/services.js'
import { SITE as CFG, CONTACTS } from '../src/config/site.js'

const SITE = 'https://singingcloudproject.com'
const DIST = path.resolve(import.meta.dirname, '..', 'dist')
const base = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const NAME = 'Singing Cloud Project'
const TAGLINE = 'Websites & SEO, automation & AI assistants, and product ads.'
const HOME_DESC = 'Singing Cloud Project builds websites with SEO, automations and AI assistants, and product ads: storyboards, AI product photos, videos and ad campaigns.'

const pages = [
  { route: '/', title: `${NAME} · Websites, AI & Product Ads`, description: HOME_DESC, priority: '1.0', kind: 'home' },
  ...SERVICES.map((s) => ({ route: `/services/${s.slug}/`, title: `${s.name} · ${NAME}`, description: `${s.name}: ${s.pitch}`, priority: '0.9', kind: 'service', s, crumb: s.name })),
  { route: '/work/', title: `Work · ${NAME}`, description: 'Product videos, AI product photos, ad campaigns and websites made by Singing Cloud Project.', priority: '0.8', kind: 'work', crumb: 'Work' },
  { route: '/contact/', title: `Contact · ${NAME}`, description: 'Start your project with Singing Cloud Project: send a message, write on Instagram or Telegram, or email.', priority: '0.7', kind: 'contact', crumb: 'Contact' },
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
    logo: `${SITE}/icon-512.png`, email: CFG.email, areaServed: 'Worldwide', description: TAGLINE, parentOrganization: ORG,
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Services',
      itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': `${SITE}/services/${s.slug}/#service` } })),
    },
  },
  ...SERVICES.map((s) => ({
    '@type': 'Service', '@id': `${SITE}/services/${s.slug}/#service`, name: s.name, serviceType: s.name,
    description: s.pitch, url: `${SITE}/services/${s.slug}/`, provider: ORG, areaServed: 'Worldwide',
  })),
]
function jsonLd(p) {
  const graph = [...graphBase]
  if (p.crumb) graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: `${SITE}${p.route}` },
    ],
  })
  // "<" escaped so nothing inside can close the script tag
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`
}

// ── crawlable page text (also the no-JavaScript version of the site) ──
const contactList = () => `<ul class="ssr-list">${CONTACTS.map((c) => `<li><a href="${esc(c.href)}" rel="noopener">${esc(c.label)}: ${esc(c.handle)}</a></li>`).join('')}<li><a href="mailto:${esc(CFG.email)}">Email: ${esc(CFG.email)}</a></li></ul>`
const bullets = (items) => `<ul class="ssr-list">${items.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`
const serviceBlock = (s) => `<article class="ssr-card"><h3>${esc(s.name)}</h3><p><b>${esc(s.headline)}</b></p><p>${esc(s.intro)}</p>${bullets(s.does)}<p><a href="/services/${s.slug}/">More about ${esc(s.name)}</a></p></article>`
const crumbs = (p) => `<nav aria-label="Breadcrumb" class="ssr-crumbs"><a href="/">Home</a> › <span aria-current="page">${esc(p.crumb)}</span></nav>`

function body(p) {
  const head = `<header class="xp-header ssr-bar"><div class="wrap ssr-row"><a href="/" class="xp-brand">${NAME}</a><nav aria-label="Main" class="ssr-nav"><a href="/#services">Services</a><a href="/work/">Work</a><a href="/contact/">Contact</a></nav></div></header>`
  const foot = `<footer class="xp-footer ssr-foot"><div class="wrap"><p><b>${NAME}</b>: ${esc(TAGLINE)} Working with clients worldwide, fully online.</p>${contactList()}</div></footer>`
  let main
  if (p.kind === 'home') {
    main = `<section class="ssr-hero hero-h" aria-label="Welcome to ${NAME}">`
      + `<img src="/media/hero360/wallpaper.webp" width="2000" height="1537" alt="" fetchpriority="high" class="ssr-bg" />`
      + `<div class="xp-window ssr-dialog"><div class="xp-titlebar"><span class="xp-title">SingingCloud.exe</span></div><div class="xp-body ssr-dialog-body">`
      + `<h1>${NAME}: websites &amp; SEO, automation &amp; AI assistants, and product ads</h1>`
      + `<p>Are you ready to experience my website? Step into a 360° cloud world and pick a cloud to see what I do.</p>`
      + `<p class="ssr-actions"><a class="xp-btn xp-btn-lg xp-btn-default" href="#services">See the services</a> <a class="xp-btn xp-btn-lg" href="/contact/">Start your project</a></p>`
      + `</div></div></section>`
      + `<section id="services" class="wrap ssr-section"><h2>Three things I do brilliantly</h2>${SERVICES.map(serviceBlock).join('')}</section>`
      + `<section class="wrap ssr-section"><h2>Start your project</h2><p>Tell me what you have in mind. I’ll reply with ideas and the next steps. The first chat is free.</p>${contactList()}</section>`
  } else if (p.kind === 'service') {
    const s = p.s
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<p class="kicker">${esc(s.kicker)}</p><h1>${esc(s.name)}</h1><p><b>${esc(s.headline)}</b></p><p>${esc(s.intro)}</p>`
      + `<h2>What I do</h2>${bullets(s.does)}`
      + `<p class="ssr-actions"><a class="xp-btn xp-btn-lg xp-btn-default" href="/contact/">${esc(s.cta)}</a></p>`
      + `<h2>Other services</h2><ul class="ssr-list">${SERVICES.filter((o) => o !== s).map((o) => `<li><a href="/services/${o.slug}/">${esc(o.name)}</a></li>`).join('')}</ul></div>`
  } else if (p.kind === 'work') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>The work</h1><p>${esc(p.description)}</p><ul class="ssr-list">${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.name)} examples</a></li>`).join('')}</ul></div>`
  } else if (p.kind === 'contact') {
    main = `<div class="wrap ssr-section ssr-top">${crumbs(p)}<h1>Let’s make something unforgettable.</h1><p>Tell me what you have in mind. I’ll reply with ideas and the next steps. The first chat is free.</p>${contactList()}</div>`
  } else {
    main = `<div class="wrap ssr-section ssr-top"><h1>This cloud drifted away.</h1><p>The page you’re looking for isn’t here. Try one of these instead:</p><ul class="ssr-list"><li><a href="/">Home</a></li>${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.name)}</a></li>`).join('')}<li><a href="/contact/">Contact</a></li></ul></div>`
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

// unknown addresses: GitHub Pages answers "404 Not Found" with this page; kept out of search results
fs.writeFileSync(path.join(DIST, '404.html'), page({ route: '/', kind: '404', title: `Page not found · ${NAME}`, description: 'This page drifted away. Find websites, AI assistants and product ads by Singing Cloud Project.' })
  .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
  .replace(/\s*<link rel="canonical" href="[^"]*" \/>/, ''))

const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    pages.map((p) => `  <url><loc>${SITE}${p.route}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join('\n')
  }\n</urlset>\n`)

// self-check: every page has its canonical, exactly one H1, valid JSON-LD and a short enough title/description
for (const p of pages) {
  const html = fs.readFileSync(path.join(DIST, p.route, 'index.html'), 'utf8')
  const fail = (m) => { throw new Error(`${p.route}: ${m}`) }
  if (!html.includes(`<link rel="canonical" href="${SITE}${p.route}" />`)) fail('canonical missing')
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('needs exactly one <h1>')
  if (p.title.length > 60) fail(`title is ${p.title.length} characters (max 60)`)
  if (p.description.length > 160) fail(`description is ${p.description.length} characters (max 160)`)
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
}
console.log(`Pages: ${pages.map((p) => p.route).join(', ')} + sitemap.xml + 404.html`)
