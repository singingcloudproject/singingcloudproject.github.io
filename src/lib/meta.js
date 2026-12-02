import { useEffect } from 'react'
const BASE = 'Singing Cloud Project'
export const HOME_TITLE = `Websites That Sell & Product Ads · ${BASE}`
export const HOME_DESC = 'Websites that rank on Google and turn visitors into enquiries, plus product ads: AI product photos, videos and storyboards. Free website check.'
const ORIGIN = 'https://singingcloudproject.com'
const set = (sel, attr, v) => document.querySelector(sel)?.setAttribute(attr, v)

// Keeps the tab title, description and canonical address right when visitors move between pages
// (the first page they open already has them in its HTML, written by scripts/prerender-routes.mjs).
export function useMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : HOME_TITLE
    if (description) set('meta[name="description"]', 'content', description)
    const path = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`
    set('link[rel="canonical"]', 'href', ORIGIN + path)
    set('meta[property="og:url"]', 'content', ORIGIN + path)
  }, [title, description])
}
