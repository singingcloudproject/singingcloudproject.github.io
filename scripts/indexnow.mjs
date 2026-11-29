// Tells Bing, Yandex, Seznam, Naver and the other IndexNow search engines that the site changed:  npm run indexnow
// Run it a minute or two after `npm run deploy` (once the new version is live).
// The key file public/30d5bd83795cf4a72634525df0fcc40e.txt proves the site is yours; keep it in public/.
const HOST = 'singingcloudproject.com'
const KEY = '30d5bd83795cf4a72634525df0fcc40e'

const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urlList.length) throw new Error('No addresses found in the live sitemap.xml')

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
})
// 200 = received, 202 = received (key still being checked); anything else is a problem
console.log(`IndexNow answered ${res.status} for ${urlList.length} pages${res.ok ? ': search engines have been told.' : `. ${await res.text()}`}`)
if (!res.ok) process.exit(1)
