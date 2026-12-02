import { useState } from 'react'
import { m as motion } from 'framer-motion'
import { SITE, CONTACTS, tgLink, callLink } from '../config/site.js'
import { BrandIcon } from './Brand.jsx'
import { XpWindow } from './Xp.jsx'
import { reveal } from '../lib/motion.js'
import { track } from '../lib/analytics.js'
import { useI18n } from '../i18n.jsx'

// Quick message buttons. English pages: "Book a free call" (WhatsApp) first, Telegram second.
// Russian pages: Telegram first, then the WhatsApp call button.
export function DirectButtons({ className = '', compact = false }) {
  const { t, lang } = useI18n()
  const call = (
    <a key="wa" className={`xp-btn xp-btn-lg ${lang === 'en' ? 'xp-btn-default' : ''}`} href={callLink(lang)} target="_blank" rel="noopener">
      <BrandIcon name="whatsapp" size={20} /> {t.contact.call}
    </a>
  )
  const tg = (
    <a key="tg" className={`xp-btn xp-btn-lg ${lang === 'ru' ? 'xp-btn-default' : ''}`} href={tgLink} target="_blank" rel="noopener">
      <BrandIcon name="telegram" size={20} /> {compact ? 'Telegram' : t.contact.tg}
    </a>
  )
  return <div className={`flex flex-wrap gap-3 ${className}`}>{lang === 'ru' ? [tg, call] : [call, tg]}</div>
}

/** The Formspree form. `check` turns it into the free website check request. */
export function EnquiryForm({ defaultService = '', check = false }) {
  const { t, c, lang } = useI18n()
  const f = t.form
  const [state, setState] = useState('idle') // idle | sending | sent | error
  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setState('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${SITE.formspreeId}`, {
        method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
      })
      setState(res.ok ? 'sent' : 'error')
      if (res.ok) { form.reset(); track('generate_lead', { form: check ? 'website_check' : 'enquiry', language: lang }) }
    } catch { setState('error') }
  }
  if (state === 'sent') {
    return (
      <div className="xp-panel p-8 text-center" role="status">
        <p className="pixel text-3xl text-[#003399]">{check ? f.sentCheck : f.sent}</p>
      </div>
    )
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <input type="hidden" name="_subject" value={check ? f.subjCheck : f.subj} />
      <input type="hidden" name="language" value={lang} />
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="xp-label">{f.name}
          <input required name="name" autoComplete="name" className="xp-input" placeholder={f.namePh} />
        </label>
        <label className="xp-label">{f.email}
          <input required type="email" name="email" autoComplete="email" className="xp-input" placeholder={f.emailPh} />
        </label>
      </div>
      {check ? (
        <>
          <label className="xp-label">{f.site}
            <input required name="website" inputMode="url" className="xp-input" placeholder={f.sitePh} />
          </label>
          <label className="xp-label">{f.better}
            <textarea name="message" rows={3} className="xp-input" placeholder={f.betterPh} />
          </label>
        </>
      ) : (
        <>
          <label className="xp-label">{f.need}
            <select name="service" defaultValue={defaultService} className="xp-input">
              <option value="">{f.notSure}</option>
              {c.SERVICES.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </label>
          <label className="xp-label">{f.project}
            <textarea required name="message" rows={4} className="xp-input" placeholder={f.projectPh} />
          </label>
        </>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="xp-btn xp-btn-lg xp-btn-default" disabled={state === 'sending'}>
          {state === 'sending' ? f.sending : check ? f.sendCheck : f.send}
        </button>
        {state === 'error' && (
          <p className="text-sm text-[#b00000]" role="alert">{f.error} <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
        )}
      </div>
    </form>
  )
}

export function ContactLinks({ className = '' }) {
  const { t } = useI18n()
  return (
    <ul className={`grid gap-2 ${className}`}>
      {CONTACTS.map((c) => (
        <li key={c.id}>
          <a className="xp-link inline-flex items-center gap-2.5" href={c.href} target="_blank" rel="noopener">
            <BrandIcon name={c.icon || c.id} size={22} /> <span><b>{c.label}</b> {c.handle}</span>
          </a>
        </li>
      ))}
      <li><a className="xp-link inline-flex items-center gap-2.5" href={`mailto:${SITE.email}`}><span aria-hidden="true" className="inline-block w-[22px] text-center text-lg">✉</span> <span><b>{t.menu.email}</b> {SITE.email}</span></a></li>
    </ul>
  )
}

export function ContactSection({ service, title, headingLevel = 2 }) {
  const { t } = useI18n()
  const H = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <section id="contact" className="relative py-20 sm:py-28" aria-labelledby="contact-title">
      <div className="wrap">
        <motion.div {...reveal}>
          <XpWindow title="New Message - Singing Cloud Project" bodyClassName="grid gap-10 p-5 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
            <div>
              <p className="xp-kicker">{t.contact.kicker}</p>
              <H id="contact-title" className="pixel mt-3 text-4xl leading-tight text-[#003399] sm:text-5xl">{title || t.contact.title}</H>
              <p className="mt-4 max-w-md text-[17px] text-[#222]">{t.contact.intro}</p>
              <DirectButtons className="mt-6" />
              <ContactLinks className="mt-6" />
            </div>
            <EnquiryForm defaultService={service?.name || ''} />
          </XpWindow>
        </motion.div>
      </div>
    </section>
  )
}
