import { SITE } from '../config/site.js'

/*
  Google Analytics 4 + Microsoft Clarity. Both stay off until their IDs are filled in src/config/site.js.
  They load after the page has finished loading, so they never slow down the first view.
  Events sent (mark the first four as "key events" in GA4 → Admin → Events):
    generate_lead     a form was sent (form: 'enquiry' | 'website_check')
    whatsapp_click    a WhatsApp link was clicked
    email_click       an email link was clicked
    view_live_demo    a "View live demo" button was clicked (demo: project id)
    telegram_click / instagram_click   other message links
*/

const w = window

export function track(name, params = {}) {
  w.gtag?.('event', name, { page_path: location.pathname, ...params })
  w.clarity?.('event', name)
}

// Which event a clicked link counts as
export function eventFor(a) {
  const h = a.getAttribute('href') || ''
  if (a.dataset.demo) return ['view_live_demo', { demo: a.dataset.demo }]
  if (h.startsWith('https://wa.me/')) return ['whatsapp_click']
  if (h.startsWith('mailto:')) return ['email_click']
  if (h.startsWith('https://t.me/')) return ['telegram_click']
  if (/instagram\.com|ig\.me/.test(h)) return ['instagram_click']
  return null
}

function addScript(src) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

export function initAnalytics() {
  const { ga4Id, clarityId } = SITE
  if (!ga4Id && !clarityId) return

  // queue events right away; the real scripts pick them up when they arrive
  if (ga4Id) {
    w.dataLayer = w.dataLayer || []
    w.gtag = function gtag() { w.dataLayer.push(arguments) } // eslint-disable-line prefer-rest-params
    w.gtag('js', new Date())
    w.gtag('config', ga4Id)
  }
  if (clarityId) w.clarity = w.clarity || function clarity() { (w.clarity.q = w.clarity.q || []).push(arguments) } // eslint-disable-line prefer-rest-params

  const load = () => {
    if (ga4Id) addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`)
    if (clarityId) addScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`)
  }
  const idle = () => (w.requestIdleCallback ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 1500))
  if (document.readyState === 'complete') idle()
  else addEventListener('load', idle, { once: true })

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]')
    const ev = a && eventFor(a)
    if (ev) track(ev[0], ev[1])
  }, true)
}
