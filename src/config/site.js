// ─────────────────────────────────────────────────────────────
// SITE SETTINGS: contact details, prices, analytics and switches. Edit here.
// ─────────────────────────────────────────────────────────────
export const SITE = {
  name: 'Singing Cloud Project',
  url: 'https://singingcloudproject.com/',
  email: 'singingcloudstudio@outlook.com',
  instagram: 'singingcloudstudio',
  telegram: 'singingcloudstudio',
  youtubeChannel: 'UCcuXMC1Ovg2Qm6cCFlelEHQ',
  formspreeId: 'mzeeydoz',

  // WhatsApp: digits only with the country code, e.g. '37499123456'. Empty = WhatsApp buttons stay hidden
  // and the sticky phone button opens Telegram instead.
  whatsapp: '',

  // ANALYTICS: paste the IDs here, then publish. Empty = nothing loads.
  ga4Id: '', // Google Analytics 4 Measurement ID, looks like 'G-ABC123XYZ9'
  clarityId: '', // Microsoft Clarity Project ID, looks like 'k2x9abcd1e'

  // Refer a client: the reward for every referred project that goes ahead
  referralReward: '10% of the project fee',

  // Black Friday offer: shown until the end of this day (visitor's own clock), then it disappears by itself.
  offerEnds: new Date(2026, 11, 7, 23, 59, 59),

  // Approved as final on 2026-11-27: the site is open to Google (see index.html and public/robots.txt).
  isDraft: false,
}

// "Starting from" prices in USD, from the price list. Shown on service and niche pages.
export const PRICES = {
  landing: { label: 'Landing page or one-page website', value: 'from $500', note: 'Includes 3 months of support' },
  website: { label: 'Multi-page website', value: 'from $1,000' },
  seo: { label: 'SEO setup', value: 'from $200' },
  support: { label: 'Website support', value: '$50 a month' },
  ads: { label: 'AI product photo or video', value: 'from $100' },
}

export const igLink = `https://ig.me/m/${SITE.instagram}`
export const igProfile = `https://www.instagram.com/${SITE.instagram}/`
export const tgLink = `https://t.me/${SITE.telegram}`
export const ytLink = `https://www.youtube.com/channel/${SITE.youtubeChannel}`
export const waLink = SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}` : ''

export const CONTACTS = [
  ...(waLink ? [{ id: 'whatsapp', label: 'WhatsApp', handle: `+${SITE.whatsapp}`, href: waLink }] : []),
  { id: 'instagram', label: 'Instagram', handle: `@${SITE.instagram}`, href: igProfile },
  { id: 'telegram', label: 'Telegram', handle: `@${SITE.telegram}`, href: tgLink },
  { id: 'youtube', label: 'YouTube', handle: 'Singing Cloud Project', href: ytLink },
]
