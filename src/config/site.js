// ─────────────────────────────────────────────────────────────
// SITE SETTINGS: contact details, prices, analytics and switches. Edit here.
// ─────────────────────────────────────────────────────────────
export const SITE = {
  name: 'Singing Cloud Project',
  url: 'https://singingcloudproject.com/',
  email: 'singingcloudstudio@outlook.com',
  telegram: 'singingcloudproject', // Telegram account for direct messages
  telegramChannel: 'singingcloudstudio', // Telegram portfolio channel (people can't message a channel)
  youtubeChannel: 'UCcuXMC1Ovg2Qm6cCFlelEHQ',
  formspreeId: 'mzeeydoz',

  // WhatsApp: digits only with the country code. "Book a free call" opens WhatsApp with a ready message.
  whatsapp: '79067591555',

  // Russian pages: launch offer for the first clients, in exchange for honest feedback
  launchOffer: { usd: 300, clients: 5 },

  // ANALYTICS: paste the IDs here, then publish. Empty = nothing loads.
  ga4Id: '', // Google Analytics 4 Measurement ID, looks like 'G-ABC123XYZ9'
  clarityId: '', // Microsoft Clarity Project ID, looks like 'k2x9abcd1e'

  // Refer a client: the reward for every referred project that goes ahead
  referralReward: { en: '20% off your own next project', ru: 'скидку 20% на ваш следующий проект' },

  // Black Friday offer: shown until the end of this day (visitor's own clock), then it disappears by itself.
  offerEnds: new Date(2026, 11, 7, 23, 59, 59),

  // Approved as final on 2026-11-27: the site is open to Google (see index.html and public/robots.txt).
  isDraft: false,
}

// "Starting from" prices in USD, from the price list. Shown on service and landing pages.
export const PRICES = {
  landing: { usd: 500, from: true, label: { en: 'Landing page or one-page website', ru: 'Лендинг или одностраничный сайт' }, note: { en: 'Includes 3 months of support', ru: 'Включая 3 месяца поддержки' } },
  website: { usd: 1000, from: true, label: { en: 'Multi-page website', ru: 'Многостраничный сайт' } },
  seo: { usd: 200, from: true, label: { en: 'SEO setup', ru: 'Настройка SEO' } },
  support: { usd: 50, month: true, label: { en: 'Website support', ru: 'Поддержка сайта' } },
  ads: { usd: 100, from: true, label: { en: 'AI product photo or video', ru: 'ИИ-фото или видео товара' } },
}

// Local currencies next to USD (approximate). Update the rates now and then: https://open.er-api.com/v6/latest/USD
export const RATES = { date: '2026-12-02', AMD: 360, RUB: 82.8, EUR: 0.92, CAD: 1.43, NZD: 1.84, AUD: 1.51 }
const STEP = { AMD: 1000, RUB: 500, EUR: 5, CAD: 5, NZD: 5, AUD: 5 } // rounding, so local prices look like real prices
const SYMBOL = { USD: '$', CAD: 'CA$', EUR: '€', RUB: '₽', AMD: 'AMD', NZD: 'NZ$', AUD: 'A$' }
const num = (n, lang) => n.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US')
export function money(usd, cur, lang = 'en') {
  const n = cur === 'USD' ? usd : Math.round((usd * RATES[cur]) / STEP[cur]) * STEP[cur]
  if (cur === 'RUB' || cur === 'AMD') return `${num(n, lang)} ${cur === 'AMD' && lang === 'ru' ? 'драмов' : SYMBOL[cur]}`
  return `${SYMBOL[cur]}${num(n, lang)}`
}
/** { main: 'from $500' | 'от $500' | '$50 a month', local: '≈ 180,000 AMD' when a local currency is given } */
export function priceText(key, lang = 'en', cur) {
  const p = PRICES[key], ru = lang === 'ru'
  const main = `${p.from ? (ru ? 'от ' : 'from ') : ''}${money(p.usd, 'USD', lang)}${p.month ? (ru ? ' в месяц' : ' a month') : ''}`
  return { main, local: cur && cur !== 'USD' ? `≈ ${money(p.usd, cur, lang)}` : '' }
}

export const tgLink = `https://t.me/${SITE.telegram}`
export const channelLink = `https://t.me/${SITE.telegramChannel}`
export const ytLink = `https://www.youtube.com/channel/${SITE.youtubeChannel}`
export const waLink = SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}` : ''
const CALL_TEXT = { en: 'Hi, I’d like to book a call about a website', ru: 'Здравствуйте! Хочу обсудить создание сайта' }
/** "Book a free call": WhatsApp with a ready message in the page's language. */
export const callLink = (lang = 'en') => `${waLink}?text=${encodeURIComponent(CALL_TEXT[lang])}`

export const CONTACTS = [
  ...(waLink ? [{ id: 'whatsapp', label: 'WhatsApp', handle: `+${SITE.whatsapp}`, href: waLink }] : []),
  { id: 'telegram', label: 'Telegram', handle: `@${SITE.telegram}`, href: tgLink },
  { id: 'telegram-channel', icon: 'telegram', label: 'Telegram channel', handle: `@${SITE.telegramChannel}`, href: channelLink },
  { id: 'youtube', label: 'YouTube', handle: 'Singing Cloud Project', href: ytLink },
]
