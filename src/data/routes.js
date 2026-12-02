// ─────────────────────────────────────────────────────────────
// EVERY PAGE OF THE SITE, in both languages. Used by the app (routes), the build script
// (one HTML file per page, sitemap, hreflang) and the language switch in the header.
// Pages with the same `key` are translations of each other (hreflang pair).
// ─────────────────────────────────────────────────────────────
import * as EN_S from './services.js'
import { NICHES as EN_NICHES } from './niches.js'
import { POSTS as EN_POSTS } from './posts.js'
import * as RU from './ru.js'

export const CONTENT = {
  en: { SERVICES: EN_S.SERVICES, NICHES: EN_NICHES, POSTS: EN_POSTS, HOME_FAQS: EN_S.HOME_FAQS, PROCESS: EN_S.PROCESS, AUDIENCE: EN_S.AUDIENCE },
  ru: { SERVICES: RU.SERVICES, NICHES: RU.NICHES, POSTS: RU.POSTS, HOME_FAQS: RU.HOME_FAQS, PROCESS: RU.PROCESS, AUDIENCE: RU.AUDIENCE },
}

export const BRAND = 'Singing Cloud Project'
export const HOME_META = {
  en: { title: `Websites That Sell & Product Ads · ${BRAND}`, description: 'Websites that rank on Google and turn visitors into enquiries, plus product ads: AI product photos, videos and storyboards. Free website check.' },
  ru: { title: `Сайт под ключ, который продаёт · ${BRAND}`, description: 'Сайт под ключ для бизнеса: находят в Яндексе и Google, приносит заявки. Цены в рублях, оплата картой российского банка. Бесплатная проверка сайта.' },
}

const pre = (lang) => (lang === 'ru' ? '/ru' : '')
export const PATH = {
  home: (lang) => (lang === 'ru' ? '/ru/' : '/'),
  service: (lang, slug) => `${pre(lang)}/${lang === 'ru' ? 'uslugi' : 'services'}/${slug}/`,
  niche: (lang, slug) => `${pre(lang)}/${slug}/`,
  blog: (lang) => `${pre(lang)}/blog/`,
  post: (lang, slug) => `${pre(lang)}/blog/${slug}/`,
  check: (lang) => (lang === 'ru' ? '/ru/besplatnaya-proverka-sayta/' : '/free-website-check/'),
  contact: (lang) => (lang === 'ru' ? '/ru/kontakty/' : '/contact/'),
  work: () => '/work/',
}

export const ROUTES = ['en', 'ru'].flatMap((lang) => {
  const C = CONTENT[lang]
  return [
    { lang, kind: 'home', key: 'home', path: PATH.home(lang) },
    ...C.SERVICES.map((item) => ({ lang, kind: 'service', key: `service:${item.id}`, path: PATH.service(lang, item.slug), item })),
    ...C.NICHES.map((item) => ({ lang, kind: 'niche', key: `niche:${item.id}`, path: PATH.niche(lang, item.slug), item })),
    { lang, kind: 'blog', key: 'blog', path: PATH.blog(lang) },
    ...C.POSTS.map((item) => ({ lang, kind: 'post', key: `post:${item.id}`, path: PATH.post(lang, item.slug), item })),
    { lang, kind: 'check', key: 'check', path: PATH.check(lang) },
    { lang, kind: 'contact', key: 'contact', path: PATH.contact(lang) },
    ...(lang === 'en' ? [{ lang, kind: 'work', key: 'work', path: PATH.work() }] : []),
  ]
})

// Addresses that moved: the build writes a redirect page for each, the app navigates
export const OLD_PATHS = { '/ru/sozdanie-saytov-moskva/': '/ru/sayt-pod-klyuch-moskva/' }

const norm = (p) => (p.endsWith('/') ? p : `${p}/`)
/** The same page in the other language (or that language's home page). */
export function altPath(pathname, toLang) {
  const here = ROUTES.find((r) => r.path === norm(pathname))
  const twin = here && ROUTES.find((r) => r.key === here.key && r.lang === toLang)
  return twin ? twin.path : PATH.home(toLang)
}
/** Both language versions of a page, for hreflang. */
export const twins = (route) => ROUTES.filter((r) => r.key === route.key)
