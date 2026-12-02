// ─────────────────────────────────────────────────────────────
// NICHE LANDING PAGES: one page each at /<slug>/, for one kind of client.
// problems: [what hurts, what I do about it]. demos: website ids from portfolio.js. work: ad ids from portfolio.js.
// prices: keys from PRICES in src/config/site.js. services: slugs of related service pages.
// ─────────────────────────────────────────────────────────────

export const NICHES = [
  {
    slug: 'website-design-for-clinics-and-beauty',
    name: 'Clinics & beauty',
    title: 'Clinic & Beauty Salon Website Design',
    description: 'Website design for clinics and beauty salons: dental clinic, spa and salon websites with online booking that bring new clients from Google. From $500.',
    kicker: 'Website design for clinics and beauty salons',
    h1: 'Website design for clinics and beauty salons that fills your calendar',
    intro: 'New clients search “dentist near me”, “spa in my city” or “lash salon open Saturday”, compare two or three websites, and book with the one that looks trustworthy and makes booking easy. I design clinic, spa and salon websites that win that comparison.',
    cta: 'Get my free website check',
    problems: [
      ['New clients can’t find you on Google', 'Local SEO and a page for every treatment, so you show up for the searches people make in your area.'],
      ['There is no way to book online', 'A clear “Book now” button on every page, linked to your booking system or a simple request form, so clients can book at 11 pm without calling.'],
      ['Your website is outdated or slow', 'A calm, modern design that loads fast on phones and shows your space, your team and your prices honestly.'],
      ['You rely only on Instagram', 'Instagram brings followers. A website brings people who are already searching for your treatment and ready to book.'],
    ],
    demos: ['jewelry-store'],
    work: ['fig-honey', 'moonlight'],
    prices: ['landing', 'website', 'seo', 'support'],
    services: ['website-design-services', 'seo-services', 'landing-page-design'],
    faqs: [
      ['Can clients book appointments on my website?', 'Yes. I add a booking button on every page that opens your existing booking system, or a short request form that sends the booking details straight to your email.'],
      ['I already have Instagram. Why do I need a website?', 'Instagram works for people who already follow you. New clients search on Google and Safari, and those searches lead to websites. A website lets you be found by people who have never heard of you.'],
      ['Can you make a website for a dental clinic?', 'Yes. Clinic websites need trust above everything: clear treatments, real prices or price ranges, your team’s qualifications and an easy way to book. I plan all of that with you.'],
      ['Will my salon show up on Google Maps?', 'I set up or improve your Google Business Profile and link it to your website, which is what Google uses for map results. I can’t promise a position, but a complete profile and website are the foundation.'],
      ['How much does a clinic or salon website cost?', 'A one-page website starts from $500 with 3 months of support. A multi-page site with a page for every treatment starts from $1,000.'],
      ['Can you also make photos of my products or treatments?', 'Yes. I create AI product photos and short videos for your products, from $100. For treatments I use your own real photos, because clients should see what you really offer.'],
    ],
  },
  {
    slug: 'website-and-ads-for-product-brands',
    name: 'Product brands',
    title: 'Ecommerce Websites & Product Ads',
    description: 'Ecommerce website design, product launch landing pages, AI product photography and AI product video ads for product brands. One studio, one look.',
    kicker: 'Websites and ads for product brands',
    h1: 'Ecommerce website design and product ads for brands that want to sell more',
    intro: 'Your product is good. Online, people judge it by the photos, the ad that stopped their scroll and the page they landed on. I make all three, so your launch looks like one brand from the first ad to the “Order” button.',
    cta: 'Plan my launch',
    problems: [
      ['Visitors come but don’t buy', 'A landing page for your product launch that answers buyers’ questions in order and ends every section with the same clear button.'],
      ['Product photos look weak', 'AI product photography in any setting, built around photos of your real product, without a studio day.'],
      ['Ad visuals don’t match each other', 'One colour palette and art direction for the whole campaign, so every ad, post and banner looks like the same brand.'],
      ['Launches look small', 'Ad storyboards planned second by second and cinematic AI product video ads that make a launch look like a big-budget shoot.'],
    ],
    demos: ['jewelry-store'],
    work: ['perfume-teaser', 'rouge', 'fine-jewelry', 'whipped-cloud', 'latte-wave', 'moonlight'],
    prices: ['ads', 'landing', 'website'],
    services: ['product-ads', 'landing-page-design', 'web-development-services'],
    faqs: [
      ['Can you make both my website and my ads?', 'Yes. When one person makes your ads and your website, the ad’s promise matches the page people land on, and that keeps them on the page.'],
      ['How do AI product photos work?', 'You send clear photos of your real product. I create the setting, light and mood around it and check every image against the real product, so customers get what they see.'],
      ['How much do product ads cost?', 'AI product photos and videos start from $100 each. A launch landing page starts from $500. Full campaigns are quoted after we agree the storyboard.'],
      ['Do you build online shops?', 'I design and build product catalogues and product pages. Shops with payments and stock are quoted after a free call, because the right setup depends on how you sell.'],
      ['Can you make visuals for marketplaces?', 'Yes. I make product images and banners in the sizes each marketplace and social platform needs, from the same art direction.'],
    ],
  },
  {
    slug: 'website-design-yerevan',
    name: 'Yerevan',
    title: 'Website Design in Yerevan, Armenia',
    description: 'Website design and development in Yerevan, plus SEO for Armenian businesses. Mobile-first websites that bring enquiries. I work in English and Russian.',
    kicker: 'Web design in Armenia',
    h1: 'Website design in Yerevan for businesses that want more clients',
    intro: 'I design and build websites for businesses in Yerevan and across Armenia, and I help them get found on Google. We can work in English or Russian.',
    cta: 'Get my free website check',
    local: { city: 'Yerevan', country: 'Armenia' },
    problems: [
      ['Tourists and expats can’t find you', 'Pages in English that answer what visitors search for, plus SEO so you show up in Yerevan searches.'],
      ['Your business lives only on Instagram', 'A website that works for people searching on Google and Safari, who are often ready to buy today.'],
      ['Your site is slow or broken on phones', 'A mobile-first website that loads fast, even on mobile data.'],
      ['Clients can’t reach you quickly', 'WhatsApp, Telegram and phone buttons on every page, and a form that lands in your inbox.'],
    ],
    demos: ['jewelry-store'],
    work: ['perfume-teaser', 'cafe-food', 'fine-jewelry'],
    prices: ['landing', 'website', 'seo', 'support'],
    services: ['website-design-services', 'web-development-services', 'seo-services'],
    faqs: [
      ['Do you work with businesses in Yerevan?', 'Yes. I work with businesses in Yerevan and the rest of Armenia, and with clients abroad.'],
      ['What languages do you work in?', 'English and Russian. Your website can be in English, Russian or both.'],
      ['Do you do SEO in Yerevan?', 'Yes: local SEO, Google Business Profile, and pages that match how people search for your service in Yerevan.'],
      ['How much does a website cost in Yerevan?', 'A one-page website starts from $500 with 3 months of support, and a multi-page website from $1,000. You get a fixed quote after a free website check.'],
      ['Can you redesign my existing website?', 'Yes. I check it for free first, keep what works and fix what loses you clients.'],
      ['How do we start?', 'Send me your website or your idea through the form, Telegram or Instagram. I reply with 3 fixes or a plan, and a price.'],
    ],
  },
]

export const nicheBySlug = (slug) => NICHES.find((n) => n.slug === slug)
