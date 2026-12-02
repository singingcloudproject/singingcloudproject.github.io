// Self-check for src/lib/analytics.js: each kind of link counts as the right event. Run: node scripts/check-analytics.mjs
import assert from 'node:assert/strict'
globalThis.window = {}
const { eventFor } = await import('../src/lib/analytics.js')
const a = (href, demo) => ({ getAttribute: () => href, dataset: demo ? { demo } : {} })
assert.deepEqual(eventFor(a('https://x.com', 'jewelry-store')), ['view_live_demo', { demo: 'jewelry-store' }])
assert.deepEqual(eventFor(a('https://wa.me/37499000000')), ['whatsapp_click'])
assert.deepEqual(eventFor(a('mailto:hi@example.com')), ['email_click'])
assert.deepEqual(eventFor(a('https://t.me/name')), ['telegram_click'])
assert.deepEqual(eventFor(a('https://ig.me/m/name')), ['instagram_click'])
assert.equal(eventFor(a('/contact')), null)
console.log('analytics events: ok')
