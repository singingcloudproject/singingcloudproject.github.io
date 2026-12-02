import { useEffect } from 'react'
import { BRAND, HOME_META } from '../data/routes.js'
import { langOf } from '../i18n.jsx'
const ORIGIN = 'https://singingcloudproject.com'
const set = (sel, attr, v) => document.querySelector(sel)?.setAttribute(attr, v)

// Keeps the tab title, description, language and canonical address right when visitors move between pages
// (the first page they open already has them in its HTML, written by scripts/prerender-routes.mjs).
export function useMeta(title, description) {
  useEffect(() => {
    const lang = langOf(location.pathname)
    document.documentElement.lang = lang
    document.title = title ? `${title} · ${BRAND}` : HOME_META[lang].title
    set('meta[name="description"]', 'content', description || HOME_META[lang].description)
    const path = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`
    set('link[rel="canonical"]', 'href', ORIGIN + path)
    set('meta[property="og:url"]', 'content', ORIGIN + path)
  }, [title, description])
}
